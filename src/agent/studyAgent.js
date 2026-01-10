import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { tools } from "../tools/studyTools.js";
import { SYSTEM_MESSAGE } from "./systemMessage.js";
import { createAgentGraph } from "./graph.js";

/**
 * Modern LangGraph StateGraph Streaming with Automatic Tool Execution
 *
 * Modern architecture for reliable token-level streaming:
 * - Uses LangGraph's StateGraph with native streaming support
 * - Automatic tool execution via ToolNode (no manual loop)
 * - Streams with streamMode: "messages" returning [messageChunk, metadata] tuples
 * - StateGraph handles message history with reducer pattern
 * - ToolNode automatically processes tool calls and adds results to state
 * - Graph handles cycles naturally without artificial iteration limits
 * - Comprehensive logging at every step for easy debugging
 *
 * Internally uses [messageChunk, metadata] tuples from LangGraph streaming API
 */

/**
 * Stream agent responses with modern LangGraph StateGraph
 * Automatic tool execution and native streaming for real-time token delivery
 *
 * @param {Array} messages - Chat history in format [{role: 'user'|'assistant', content: string}]
 * @param {string} apiKey - Google API key
 * @returns {AsyncGenerator<[object, object]>} Stream of [messageChunk, metadata] tuples from LangGraph
 */
export async function* streamAgent(messages, apiKey) {
  if (!apiKey) {
    throw new Error("API key is required");
  }

  try {
    // Mask API key for logging
    const maskedKey = apiKey
      ? `${apiKey.slice(0, 8)}...${apiKey.slice(-4)}`
      : "None";
    console.log("🔑 API Key:", maskedKey);

    // Convert messages to LangChain format
    const conversationHistory = messages
      .map((msg) => {
        if (msg.role === "system") {
          return new SystemMessage(msg.content);
        } else if (msg.role === "user") {
          return new HumanMessage(msg.content);
        } else if (msg.role === "assistant") {
          return new AIMessage(msg.content);
        } else {
          // Unknown role - log and skip
          console.warn(`⚠️ Unknown message role: ${msg.role}, skipping`);
          return null;
        }
      })
      .filter((msg) => msg !== null); // Remove null entries

    console.log("📜 Converted", conversationHistory.length, "messages");

    // Inject system message if not present
    if (
      conversationHistory.length === 0 ||
      conversationHistory[0].constructor.name !== "SystemMessage"
    ) {
      conversationHistory.unshift(new SystemMessage(SYSTEM_MESSAGE));
      console.log("💡 System message injected");
      console.log("📋 System message preview:", SYSTEM_MESSAGE.slice(0, 100) + "...");
    }

    console.log("📊 Total messages (with system):", conversationHistory.length);
    console.log("🗂️ Conversation structure:", {
      hasSystem: conversationHistory[0]?.constructor.name === "SystemMessage",
      historyCount: conversationHistory.length - 1,
      lastRole: conversationHistory[conversationHistory.length - 1]?.constructor.name,
    });

    // Step A: Create LLM with tools bound
    console.log("🔧 Initializing LLM with tools...");
    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      apiKey: apiKey,
      temperature: 0.7,
      streaming: true,
      maxOutputTokens: 30000,
    });
    const llmWithTools = llm.bindTools(tools);
    console.log("✅ LLM initialized with", tools.length, "tools");

    // Step B: Build StateGraph
    console.log("🏗️ Building StateGraph...");
    const graph = createAgentGraph(llmWithTools, tools);
    console.log("✅ StateGraph compiled");

    // Step C: Prepare initial state
    const initialState = {
      messages: conversationHistory,
    };
    console.log("📦 Initial state prepared with", conversationHistory.length, "messages");

    // Step D: Stream with modern API
    // LangGraph handles all message chunking, tool execution, and state management.
    // No manual batching needed - StateGraph streams tokens natively.
    console.log("🚀 Starting StateGraph stream with streamMode: 'messages'...");
    const stream = await graph.stream(initialState, {
      streamMode: "messages",
    });

    let tokenCount = 0;
    let totalContent = "";

    // Iterate over [messageChunk, metadata] tuples
    for await (const [messageChunk, metadata] of stream) {
      
      // Detect message type and yield ALL message types (not just content)
      let messageType = null;
      let enhancedMetadata = { ...metadata };
      
      // Check for tool calls (AIMessage with tool_calls)
      if (messageChunk.tool_calls && messageChunk.tool_calls.length > 0) {
        messageType = 'tool_call';
        const toolNames = messageChunk.tool_calls.map((tc) => tc.name).join(", ");
        enhancedMetadata.messageType = 'tool_call';
        enhancedMetadata.toolNames = toolNames;
        enhancedMetadata.toolCalls = messageChunk.tool_calls;
        
        console.log(`⚙️ Tool calls detected: ${toolNames}`);
        console.log(`🔄 ToolNode will execute automatically...`);
        
        // Yield tool call to UI
        yield [messageChunk, enhancedMetadata];
        continue;
      }
      
      // Check for tool results (ToolMessage)
      if (messageChunk.constructor.name === 'ToolMessage') {
        messageType = 'tool_result';
        enhancedMetadata.messageType = 'tool_result';
        enhancedMetadata.toolOutput = messageChunk.content;
        enhancedMetadata.toolCallId = messageChunk.tool_call_id;
        
        const preview = typeof messageChunk.content === 'string' 
          ? messageChunk.content.slice(0, 100)
          : String(messageChunk.content).slice(0, 100);
        console.log(`✅ Tool result received: ${preview}...`);
        
        // Yield tool result to UI
        yield [messageChunk, enhancedMetadata];
        continue;
      }
      
      // Regular content streaming (AIMessage with content)
      if (messageChunk.content) {
        messageType = 'content';
        const content = messageChunk.content;
        totalContent += content;
        tokenCount++;
        
        enhancedMetadata.messageType = 'content';

        // Log periodic updates
        if (tokenCount <= 5 || tokenCount % 20 === 0) {
          const preview = content.slice(0, 20);
          console.log(
            `📨 Token ${tokenCount}: "${preview}${content.length > 20 ? "..." : ""}"`
          );
        }

        // Log metadata for debugging
        if (tokenCount === 1 && metadata) {
          console.log("🏷️ Stream metadata:", {
            langgraph_step: metadata.langgraph_step,
            langgraph_node: metadata.langgraph_node,
            langgraph_triggers: metadata.langgraph_triggers,
          });
        }

        // Yield content tuple to UI
        yield [messageChunk, enhancedMetadata];
      }
    }

    console.log(
      `✅ Stream complete: ${totalContent.length} chars, ${tokenCount} message chunks`
    );
    console.log("🏁 StateGraph execution complete");

  } catch (error) {
    console.error("❌ Error in streamAgent:", error);

    // User-friendly error messages
    if (
      error.message?.includes("API key") ||
      error.message?.includes("API_KEY_INVALID")
    ) {
      throw new Error("Invalid API key. Please check your Google API key.");
    } else if (
      error.message?.includes("quota") ||
      error.message?.includes("RATE_LIMIT")
    ) {
      throw new Error("API quota exceeded. Please try again later.");
    } else if (
      error.message?.includes("network") ||
      error.message?.includes("fetch")
    ) {
      throw new Error(
        "Network error. Please check your connection and try again."
      );
    } else {
      throw new Error(`Error: ${error.message}`);
    }
  }
}
