import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { SUGGESTION_SYSTEM_MESSAGE } from "./suggestionSystemMessage.js";
import { useStudyStore } from "../store/useStudyStore.js";


// Import only read-only tools for suggestion generation
import {
  listSubjects,
  listModules,
  listTasks,
  getStudyStats,
  listEvents,
  getCurrentDateTime,
} from "../tools/studyTools.js";

import { useAIStore } from "../store/useAIStore.js";


const suggestioSettings = useAIStore.getState().suggestionSettings


// Read-only tools for data fetching
const READ_ONLY_TOOLS = [
  listSubjects,
  listModules,
  listTasks,
  getStudyStats,
  listEvents,
  getCurrentDateTime,
];

// Maximum iterations to prevent infinite loops
const MAX_ITERATIONS = 5;

/**
 * Create ChatGroq LLM instance with tools bound
 */
function createGroqLLM(apiKey) {
  const llm = new ChatGroq({
    model: "llama-3.3-70b-versatile",
    apiKey: apiKey,
    temperature: 0.5, // Lower temperature for focused suggestions
    maxTokens: 10000,
  });

  return llm.bindTools(READ_ONLY_TOOLS);
}

function createGoogleGenAILLM(apiKey) {
  const llm = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: apiKey,
    temperature: 0.5,
    maxOutputTokens: 10000,
  });
  return llm.bindTools(READ_ONLY_TOOLS);
}

/**
 * Generate AI-powered study suggestions using selected AI provider
 * Uses manual ReAct loop to execute tools and generate JSON-formatted suggestions
 *
 * @param {string} apiKey - API key (Groq or Gemini)
 * @param {string} provider - AI provider ('groq' or 'gemini')
 * @returns {Promise<Array>} Array of suggestion objects
 */
export async function generateSuggestions(apiKey, provider = 'groq') {
  if (!apiKey && provider === 'groq') {
    throw new Error("API key is required for suggestion generation");
  }

  try {
    console.log(`🤖 Starting suggestion generation with ${provider === 'gemini' ? 'Gemini' : 'ChatGroq'}...`);

  let maxSuggestions = suggestioSettings.maxSuggestions;

    // Create LLM instance based on provider
    const llm = provider === 'gemini' ? createGoogleGenAILLM(apiKey) : createGroqLLM(apiKey);

    // Initial messages
    const messages = [
      new SystemMessage(SUGGESTION_SYSTEM_MESSAGE),
      new HumanMessage(
        `Analyze my current study data and generate ${maxSuggestions} personalized suggestions. Return ONLY a valid JSON array with no markdown formatting.`
      ),
    ];

    // Manual ReAct loop
    let currentMessages = [...messages];
    let iteration = 0;
    let finalResponse = null;

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      console.log(`🔄 Suggestion agent iteration ${iteration}/${MAX_ITERATIONS}`);

      // Invoke LLM (non-streaming for suggestions)
      const response = await llm.invoke(currentMessages);
      console.log(`📨 Received response from ${provider === 'gemini' ? 'Gemini' : 'ChatGroq'}`);

      // Check for tool calls
      const toolCalls = response?.tool_calls || [];

      if (toolCalls.length === 0) {
        // No more tool calls, this is the final response
        console.log("✅ Final response received, no tool calls");
        finalResponse = response.content;
        break;
      }

      // Tool calls detected - execute them
      const toolNames = toolCalls.map((tc) => tc.name).join(", ");
      console.log(`⚙️ Executing ${toolCalls.length} tool(s): ${toolNames}`);

      // Add AI response to message history
      currentMessages.push(response);

      // Execute each tool
      for (const toolCall of toolCalls) {
        const toolName = toolCall.name;
        const toolArgs = toolCall.args;

        console.log(`⚙️ Invoking ${toolName} with args:`, toolArgs);

        try {
          // Find and invoke tool
          const tool = READ_ONLY_TOOLS.find((t) => t.name === toolName);
          if (!tool) {
            throw new Error(`Tool ${toolName} not found`);
          }

          const result = await tool.invoke(toolArgs);
          const resultPreview =
            typeof result === "string"
              ? result.slice(0, 150)
              : JSON.stringify(result).slice(0, 150);

          console.log(`✅ ${toolName} result:`, resultPreview + "...");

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
              content: `Error executing ${toolName}: ${error.message}`,
              tool_call_id: toolCall.id,
            })
          );
        }
      }

      // Continue loop to get LLM's response to tool results
      console.log("🔄 Continuing with tool results...");
    }

    if (iteration >= MAX_ITERATIONS) {
      console.warn(`⚠️ Max iterations (${MAX_ITERATIONS}) reached`);
      throw new Error("Suggestion generation timed out");
    }

    if (!finalResponse) {
      throw new Error("No response received from suggestion agent");
    }

    // Parse JSON response
    console.log("📋 Parsing suggestions from response...");
    const suggestions = parseJSONResponse(finalResponse);

    console.log(`✅ Generated ${suggestions.length} suggestions`);
    return suggestions;
  } catch (error) {
    console.error("❌ Error generating suggestions:", error);

    // Return empty array on error to prevent UI crashes
    if (error.message?.includes("API key") || error.message?.includes("401")) {
      throw new Error("Invalid Groq API key. Please check your configuration.");
    } else if (error.message?.includes("quota") || error.message?.includes("429")) {
      throw new Error("Groq API rate limit exceeded. Please try again later.");
    } else {
      console.error("Suggestion generation failed:", error.message);
      return []; // Graceful degradation
    }
  }
}

/**
 * Parse JSON response from LLM, handling markdown code blocks
 * @param {string} response - Raw LLM response
 * @returns {Array} Parsed suggestions array
 */
function parseJSONResponse(response) {
  try {
    // Remove markdown code blocks if present
    let cleanedResponse = response.trim();

    // Remove ```json ... ``` wrapper
    if (cleanedResponse.startsWith("```json")) {
      cleanedResponse = cleanedResponse.replace(/```json\s*/g, "");
      cleanedResponse = cleanedResponse.replace(/```\s*$/g, "");
    } else if (cleanedResponse.startsWith("```")) {
      cleanedResponse = cleanedResponse.replace(/```\s*/g, "");
    }

    cleanedResponse = cleanedResponse.trim();

    // Parse JSON
    const parsed = JSON.parse(cleanedResponse);

    // Validate it's an array
    if (!Array.isArray(parsed)) {
      console.warn("Response is not an array, wrapping in array");
      return [parsed];
    }

    // Add unique IDs and timestamps to each suggestion
    const suggestions = parsed.map((suggestion, index) => ({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...suggestion,
    }));

    // Validate suggestion structure
    const validSuggestions = suggestions.filter((s) => {
      const isValid =
        s.priority &&
        s.title &&
        s.description &&
        s.reason &&
        s.type;

      if (!isValid) {
        console.warn("Invalid suggestion structure:", s);
      }

      return isValid;
    });

    console.log(`✅ Validated ${validSuggestions.length}/${suggestions.length} suggestions`);
    return validSuggestions;
  } catch (error) {
    console.error("❌ JSON parsing error:", error.message);
    console.error("Raw response:", response);
    
    // Return empty array on parsing failure
    return [];
  }
}

/**
 * Get Groq API key from store settings
 * @returns {string | null} API key or null
 */
export function getGroqApiKey() {
  const settings = useStudyStore.getState().settings;
  return settings.groqApiKey || null;
}

/**
 * Get API key and provider from store settings
 * @returns {{ apiKey: string | null, provider: string }} API key and provider
 */
export function getSuggestionConfig() {
  const settings = useStudyStore.getState().settings;
  const suggestionSettings = useAIStore.getState().suggestionSettings;
  const provider = suggestionSettings.provider || 'groq';

  const aiStore = useAIStore.getState();
  // console.log(aiStore)
  
  if (provider === 'gemini') {
    return { apiKey: aiStore.apiKey || settings.googleApiKey || null, provider: 'gemini' };
  }
  
  return { apiKey: settings.groqApiKey || null, provider: 'groq' };
}
