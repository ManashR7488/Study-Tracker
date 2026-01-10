import { tool } from "@langchain/core/tools";
import { z } from "zod";

/**
 * Generate a Quiz Tool
 * Returns a JSON structure for a quiz that the UI (eventually) or Agent can render.
 */
export const generateQuiz = tool(
  async ({ subject, topic, difficulty, questionCount }) => {
    // This is a "prompt-tool" - it instructs the agent (or returns structure for the agent)
    // Since we are inside the agent loop, we return a structured request that the agent *itself* 
    // satisfies by generating the content, OR we return a system prompt if we were using a sub-agent.
    // However, in a single-agent ReAct loop, tools usually perform *actions*.
    // PURE GENERATION is something the LLM does naturally. 
    // But having a tool helps structured output.
    
    // For now, we'll return a structured Instruction for the LLM to follow in its FINAL response.
    return JSON.stringify({
      instruction: "Please generate a quiz based on these parameters.",
      parameters: {
        subject,
        topic,
        difficulty,
        questionCount
      },
      format_required: {
        type: "json_quiz",
        structure: [
          {
            question: "string",
            options: ["string", "string", "string", "string"],
            correctAnswer: "string (matches one option)",
            explanation: "string"
          }
        ]
      }
    }); 
  },
  {
    name: "generateQuiz",
    description: "Generate a practice quiz for a specific topic to test knowledge.",
    schema: z.object({
      subject: z.string().describe("The subject name (e.g. Physics)"),
      topic: z.string().describe("The specific topic (e.g. Kinematics)"),
      difficulty: z.enum(["easy", "medium", "hard"]).describe("Difficulty level"),
      questionCount: z.number().default(5).describe("Number of questions"),
    }),
  }
);

/**
 * Create Flashcards Tool
 */
export const createFlashcards = tool(
  async ({ topic, count }) => {
     return JSON.stringify({
      instruction: "Please generate flashcards based on these parameters.",
      parameters: {
        topic,
        count
      },
      format_required: {
        type: "json_flashcards",
        structure: [
          {
            front: "string (concept/question)",
            back: "string (definition/answer)"
          }
        ]
      }
    }); 
  },
  {
    name: "createFlashcards",
    description: "Generate study flashcards for a given topic.",
    schema: z.object({
      topic: z.string().describe("Topic to create flashcards for"),
      count: z.number().default(5).describe("Number of flashcards"),
    }),
  }
);
