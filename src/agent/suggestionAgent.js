import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { SUGGESTION_SYSTEM_MESSAGE } from "./suggestionSystemMessage.js";
import { useStudyStore } from "../store/useStudyStore.js";
import { createSuggestionGraph } from "./graph.js";


// Import only read-only tools for suggestion generation
import {
  listSubjects,
  listModules,
  listTasks,
  getStudyStats,
  listEvents,
  getCurrentDateTime,
  getUserState,
  getUserPreferences,
  getTimeContext,
} from "../tools/studyTools.js";

import { useAIStore } from "../store/useAIStore.js";


// Read-only tools for data fetching (9 tools total)
const READ_ONLY_TOOLS = [
  listSubjects,
  listModules,
  listTasks,
  getStudyStats,
  listEvents,
  getCurrentDateTime,
  getUserState,
  getUserPreferences,
  getTimeContext,
];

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
 * Uses LangGraph StateGraph with automatic tool execution.
 * Non-streaming invocation with graph.invoke() for batch suggestion generation.
 * Supports both Groq and Gemini providers with 9 read-only tools.
 *
 * @param {string} apiKey - API key (Groq or Gemini)
 * @param {string} provider - AI provider ('groq' or 'gemini')
 * @returns {Promise<Array>} Array of suggestion objects
 */
export async function generateSuggestions(apiKey, provider = 'groq') {
  // Validate API key for both providers
  if (!apiKey) {
    throw new Error("API key is required for suggestion generation");
  }

  try {
    // console.log(`🤖 Starting suggestion generation with ${provider === 'gemini' ? 'Gemini' : 'ChatGroq'}...`);

    // Read fresh suggestionSettings on each call
    const suggestionSettings = useAIStore.getState().suggestionSettings;
    const maxSuggestions = suggestionSettings.maxSuggestions;

    // Create LLM instance based on provider
    const llm = provider === 'gemini' ? createGoogleGenAILLM(apiKey) : createGroqLLM(apiKey);

    // Build StateGraph for non-streaming invocation
    // console.log("🏗️ Building suggestion graph...");
    const graph = createSuggestionGraph(llm, READ_ONLY_TOOLS);
    // console.log("✅ Suggestion graph compiled");

    // Prepare initial state with system message and user prompt
    const initialState = {
      messages: [
        new SystemMessage(SUGGESTION_SYSTEM_MESSAGE),
        new HumanMessage(
          `Analyze my current study data and generate ${maxSuggestions} personalized suggestions. Return ONLY a valid JSON array with no markdown formatting.`
        ),
      ],
    };

    // StateGraph invocation - LangGraph handles all tool execution automatically
    // console.log("🚀 Invoking suggestion graph...");
    const finalState = await graph.invoke(initialState);
    // console.log("✅ Graph invocation complete");

    // Extract the last message from the state
    const lastMessage = finalState.messages[finalState.messages.length - 1];
    const finalResponse = lastMessage.content;

    if (!finalResponse) {
      throw new Error("No response received from suggestion agent");
    }

    // Parse JSON response
    // console.log("📋 Parsing suggestions from response...");
    const suggestions = parseJSONResponse(finalResponse);

    // console.log(`✅ Generated ${suggestions.length} suggestions`);
    return suggestions;
  } catch (error) {
    // console.error("❌ Error generating suggestions:", error);

    // Return empty array on error to prevent UI crashes
    if (error.message?.includes("API key") || error.message?.includes("401")) {
      throw new Error("Invalid API key. Please check your configuration.");
    } else if (error.message?.includes("quota") || error.message?.includes("429")) {
      throw new Error("API rate limit exceeded. Please try again later.");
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

    // console.log(`✅ Validated ${validSuggestions.length}/${suggestions.length} suggestions`);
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
