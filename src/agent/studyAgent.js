import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { tools } from "../tools/studyTools.js";
import { SYSTEM_MESSAGE } from "./systemMessage.js";
import { STREAMING_CONFIG } from "../config/streaming.js";

/**
 * Direct LLM Streaming with Manual ReAct Agent Loop
 *
 * Simplified architecture for reliable token-level streaming:
 * - Uses Gemini's native .stream() method for real-time token emission
 * - Manual tool execution loop: Stream → detect tool calls → execute → continue
 * - No LangGraph state management overhead
 * - Chunk batching to reduce generator yields and prevent render storms
 * - Comprehensive logging at every step for easy debugging
 */

// Maximum iterations to prevent infinite loops
const MAX_ITERATIONS = 10;

/**
 * Create LLM instance with tools bound
 */
function createLLM(apiKey) {
  const llm = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: apiKey,
    temperature: 0.7,
    streaming: true,
    maxOutputTokens: 30000,
  });

  return llm.bindTools(tools);
}

/**
 * Stream agent responses with manual ReAct loop
 * Direct LLM streaming with tool execution for real-time token delivery
 *
 * @param {Array} messages - Chat history in format [{role: 'user'|'assistant', content: string}]
 * @param {string} apiKey - Google API key
 * @returns {AsyncGenerator<string>} Stream of text chunks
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

    // Create LLM with tools
    const llmWithTools = createLLM(apiKey);

    // Manual ReAct loop
    let currentMessages = [...conversationHistory];
    let iteration = 0;

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      console.log(`🚀 Agent iteration ${iteration}/${MAX_ITERATIONS}`);

      // Stream LLM response
      console.log("💬 Streaming LLM response...");
      const stream = await llmWithTools.stream(currentMessages);

      let fullResponse = null;
      let contentBuffer = "";
      let chunkBuffer = "";
      let chunksSinceYield = 0;
      let tokenCount = 0;

      // Stream tokens in real-time with batching
      for await (const chunk of stream) {
        fullResponse = fullResponse ? fullResponse.concat(chunk) : chunk;

        if (chunk.content) {
          const preview = chunk.content.slice(0, 20);
          tokenCount++;
          
          if (tokenCount <= 5 || tokenCount % 20 === 0) {
            console.log(
              `📨 Token ${tokenCount}: "${preview}${chunk.content.length > 20 ? "..." : ""}"`
            );
          }
          
          contentBuffer += chunk.content;
          chunkBuffer += chunk.content;
          chunksSinceYield++;
          
          // Yield batched chunks to reduce generator yields
          if (chunksSinceYield >= STREAMING_CONFIG.MAX_CHUNKS_PER_RENDER) {
            yield chunkBuffer;
            chunkBuffer = "";
            chunksSinceYield = 0;
          }
        }
      }
      
      // Yield remaining buffered content
      if (chunkBuffer) {
        yield chunkBuffer;
      }

      console.log(
        `✅ Stream complete: ${contentBuffer.length} chars, ${tokenCount} tokens`
      );

      // Check for tool calls
      const toolCalls = fullResponse?.tool_calls || [];

      if (toolCalls.length === 0) {
        console.log("✅ Response complete, no tool calls");
        console.log(`🏁 Agent loop complete after ${iteration} iteration(s)`);
        return;
      }

      // Tool calls detected
      const toolNames = toolCalls.map((tc) => tc.name).join(", ");
      console.log(`⚙️ Detected ${toolCalls.length} tool call(s): ${toolNames}`);
      yield `\n\n⚙️Executing: ${toolNames}...\n`;

      // Add AI message with tool calls to history
      currentMessages.push(fullResponse);

      // Execute each tool
      for (const toolCall of toolCalls) {
        const toolName = toolCall.name;
        const toolArgs = toolCall.args;

        console.log(
          `⚙️ Executing ${toolName}(${JSON.stringify(toolArgs).slice(
            0,
            50
          )}...)`
        );

        try {
          // Find and invoke tool
          const tool = tools.find((t) => t.name === toolName);
          if (!tool) {
            throw new Error(`Tool ${toolName} not found`);
          }

          const result = await tool.invoke(toolArgs);
          
          // Parse result for better handling
          let resultContent = result;
          let parsedResult = null;
          
          if (typeof result === "string") {
            try {
              parsedResult = JSON.parse(result);
              console.log(`📋 Parsed structured result from ${toolName}:`, {
                hasInstruction: !!parsedResult.instruction,
                topicName: parsedResult.topicName,
                context: parsedResult.context?.slice(0, 50),
              });
            } catch {
              // Not JSON, treat as plain string
            }
          }
          
          const resultPreview =
            typeof result === "string"
              ? result.slice(0, 100)
              : JSON.stringify(result).slice(0, 100);

          console.log(
            `✅ ${toolName} → ${resultPreview}${
              result.length > 100 ? "..." : ""
            }`
          );

          // Add tool result to history
          currentMessages.push(
            new ToolMessage({
              content:
                typeof result === "string" ? result : JSON.stringify(result),
              tool_call_id: toolCall.id,
            })
          );
        } catch (error) {
          console.error(`❌ Tool ${toolName} error:`, error.message);

          // Add error message to history
          currentMessages.push(
            new ToolMessage({
              content: `Error: ${error.message}`,
              tool_call_id: toolCall.id,
            })
          );
        }
      }

      // Continue loop to get LLM's response to tool results
      console.log("🔄 Continuing loop with tool results...");
    }

    // Max iterations reached
    console.warn(`⚠️ Max iterations (${MAX_ITERATIONS}) reached, stopping`);
    yield "\n\n(Maximum iteration limit reached)";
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
