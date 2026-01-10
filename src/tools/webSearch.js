import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { useStudyStore } from "../store/useStudyStore.js";

/**
 * Web Search Tool using Tavily API
 * Does not require @langchain/community, uses direct fetch
 */
export const searchWeb = tool(
  async ({ query }) => {
    const settings = useStudyStore.getState().settings;
    const apiKey = settings.tavilyApiKey;

    if (!apiKey) {
      return "Error: Tavily API key is not set in settings. Please ask the user to configure it in the Settings page.";
    }

    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: apiKey,
          query: query,
          search_depth: "basic",
          include_answer: true,
          max_results: 5,
        }),
      });

      if (!response.ok) {
        throw new Error(`Tavily API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Format results for the LLM
      const results = data.results.map((r, i) => `[${i+1}] ${r.title}\n${r.content}\nURL: ${r.url}`).join("\n\n");
      const answer = data.answer ? `Direct Answer: ${data.answer}\n\n` : "";
      
      return `${answer}Search Results:\n${results}`;
    } catch (error) {
      return `Error performing web search: ${error.message}`;
    }
  },
  {
    name: "searchWeb",
    description: "Search the web for real-time information, tutorials, or facts. Use this when the answer requires external knowledge not present in the study data.",
    schema: z.object({
      query: z.string().describe("The search query"),
    }),
  }
);
