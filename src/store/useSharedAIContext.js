import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Shared context store for AI agents to communicate
 * Both chat agent and suggestion agent can read/write here
 */
export const useSharedAIContext = create(
  persist(
    (set, get) => ({
      // Last generated suggestions with metadata
      lastSuggestions: [],
      lastSuggestionMetadata: {
        generatedAt: null,
        generatedBy: null, // 'ai' | 'rules'
        userContext: null, // Snapshot of userState when generated
      },

      // Recent chat topics for suggestion context
      recentChatTopics: [],
      
      // User intents extracted from chat
      userIntents: [],
      
      // Cross-agent messages
      crossAgentMessages: [],
      
      // Last interaction timestamp
      lastInteractionTime: null,

      // Actions
      setLastSuggestions: (suggestions, metadata) =>
        set({
          lastSuggestions: suggestions,
          lastSuggestionMetadata: {
            generatedAt: Date.now(),
            generatedBy: metadata.generatedBy || 'unknown',
            userContext: metadata.userContext || null,
          },
        }),

      addChatTopic: (topic) =>
        set((state) => ({
          recentChatTopics: [
            { topic, timestamp: Date.now() },
            ...state.recentChatTopics.slice(0, 9) // Keep last 10
          ],
        })),

      addUserIntent: (intent, expiresInMinutes = 1440) => // Default 24 hours
        set((state) => ({
          userIntents: [
            ...state.userIntents,
            {
              intent,
              timestamp: Date.now(),
              expiresAt: Date.now() + (expiresInMinutes * 60 * 1000),
            },
          ],
        })),

      clearExpiredIntents: () =>
        set((state) => ({
          userIntents: state.userIntents.filter(
            item => item.expiresAt > Date.now()
          ),
        })),

      addCrossAgentMessage: (from, to, message) =>
        set((state) => ({
          crossAgentMessages: [
            ...state.crossAgentMessages,
            {
              from, // 'chat' | 'suggestion'
              to, // 'chat' | 'suggestion'
              message,
              timestamp: Date.now(),
            },
          ].slice(-20), // Keep last 20 messages
        })),

      updateInteractionTime: () =>
        set({ lastInteractionTime: Date.now() }),

      // Get active intents
      getActiveIntents: () => {
        const state = get();
        return state.userIntents.filter(item => item.expiresAt > Date.now());
      },
    }),
    {
      name: "shared-ai-context-storage",
    }
  )
);
