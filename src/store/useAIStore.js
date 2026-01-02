import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * @typedef {Object} Message
 * @property {string} id - Unique message identifier
 * @property {'user' | 'assistant' | 'system'} role - Message role
 * @property {string} content - Message content
 * @property {string} timestamp - ISO timestamp
 * @property {string} threadId - Parent thread ID
 */

/**
 * @typedef {Object} Thread
 * @property {string} id - Unique thread identifier
 * @property {string} title - Thread title
 * @property {string} color - Thread color theme ('gray' | 'blue' | 'indigo' | 'purple' | 'pink' | 'red' | 'orange' | 'green')
 * @property {string} createdAt - ISO timestamp
 * @property {string | null} lastMessageAt - Last message ISO timestamp
 * @property {number} messageCount - Number of messages in thread
 */

/**
 * @typedef {Object} Suggestion
 * @property {string} id - Unique suggestion identifier
 * @property {'high' | 'medium' | 'low'} priority - Suggestion priority level
 * @property {string} title - Suggestion title
 * @property {string} description - Detailed description
 * @property {string} reason - Why this suggestion matters
 * @property {'overdue' | 'exam' | 'neglected' | 'break' | 'hydration' | 'ai' | 'progress'} type - Suggestion type
 * @property {string} timestamp - ISO timestamp
 * @property {Object} [action] - Optional action payload
 */

/**
 * @typedef {Object} AIState
 * @property {Message[]} messages - All chat messages across threads
 * @property {Thread[]} threads - Conversation thread metadata
 * @property {string | null} currentThreadId - Active thread ID
 * @property {boolean} isLoading - Agent processing indicator
 * @property {string | null} apiKey - Gemini API key (persisted)
 * @property {Suggestion[]} suggestions - AI-generated suggestions
 * @property {string | null} lastSuggestionTime - Last suggestion generation timestamp
 * @property {boolean} isSuggestionLoading - Suggestion generation indicator
 * @property {Object} suggestionSettings - Suggestion preferences
 * @property {(title?: string) => string} newThread - Create new conversation thread
 * @property {(threadId: string) => void} switchThread - Change active thread
 * @property {(threadId: string) => void} deleteThread - Remove thread and messages
 * @property {(threadId: string, updates: Partial<Thread>) => void} updateThread - Update thread properties
 * @property {(role: 'user' | 'assistant' | 'system', content: string, threadId?: string) => string} addMessage - Add message to thread
 * @property {(messageId: string, content: string) => void} updateMessage - Update message content
 * @property {(threadId?: string) => void} clearMessages - Remove all messages for thread
 * @property {(threadId?: string) => Message[]} getThreadMessages - Get filtered messages for thread
 * @property {(key: string) => void} setApiKey - Store Gemini API key
 * @property {() => string | null} getApiKey - Retrieve API key
 * @property {() => void} clearApiKey - Remove API key
 * @property {(isLoading: boolean) => void} setLoading - Toggle loading state
 * @property {() => Thread | null} getCurrentThread - Get current thread object
 * @property {(limit?: number) => Thread[]} getRecentThreads - Get recent threads sorted
 * @property {(suggestions: Suggestion[]) => void} setSuggestions - Store generated suggestions
 * @property {() => Suggestion[]} getSuggestions - Get current suggestions
 * @property {(suggestionId: string) => void} dismissSuggestion - Remove a suggestion
 * @property {(settings: Partial<Object>) => void} updateSuggestionSettings - Update suggestion preferences
 */

/**
 * AI Chat Store with thread-based conversation management
 * Persists messages, threads, and API key to localStorage
 * 
 * Integration with useStudyStore:
 * Import useStudyStore for tool access:
 * import { useStudyStore } from './useStudyStore';
 * Access in agent tools via: useStudyStore.getState().addSubject(...)
 */
export const useAIStore = create(
  persist(
    (set, get) => ({
      // Initial State
      messages: [],
      threads: [],
      currentThreadId: null,
      isLoading: false,
      apiKey: null,
      
      // Suggestion State
      suggestions: [],
      lastSuggestionTime: null,
      isSuggestionLoading: false,
      suggestionSettings: {
        enabled: true,
        frequency: 3600000, // 1 hour in milliseconds
        maxSuggestions: 5,
        includeBreakReminders: true,
        includeHydrationReminders: true,
        provider: 'groq', // 'groq' or 'gemini'
      },

      // ============================================
      // Thread Management Actions
      // ============================================

      /**
       * Create a new conversation thread
       * @param {string} [title] - Optional thread title
       * @returns {string} New thread ID
       */
      newThread: (title) => {
        const id = crypto.randomUUID();
        const thread = {
          id,
          title: title || "New Chat",
          color: 'gray',
          createdAt: new Date().toISOString(),
          lastMessageAt: null,
          messageCount: 0,
        };

        set((state) => ({
          threads: [...state.threads, thread],
          currentThreadId: id,
        }));

        return id;
      },

      /**
       * Switch to an existing thread
       * @param {string} threadId - Thread ID to switch to
       */
      switchThread: (threadId) => {
        const { threads } = get();
        const threadExists = threads.some((t) => t.id === threadId);

        if (threadExists) {
          set({ currentThreadId: threadId });
        } else {
          console.warn(`Thread ${threadId} does not exist`);
        }
      },

      /**
       * Delete a thread and all its messages
       * @param {string} threadId - Thread ID to delete
       */
      deleteThread: (threadId) => {
        set((state) => {
          const updatedThreads = state.threads.filter((t) => t.id !== threadId);
          const updatedMessages = state.messages.filter(
            (m) => m.threadId !== threadId
          );

          // If deleted thread was current, switch to most recent thread
          let newCurrentThreadId = state.currentThreadId;
          if (state.currentThreadId === threadId) {
            const sortedThreads = [...updatedThreads].sort(
              (a, b) =>
                new Date(b.lastMessageAt || b.createdAt).getTime() -
                new Date(a.lastMessageAt || a.createdAt).getTime()
            );
            newCurrentThreadId = sortedThreads.length > 0 ? sortedThreads[0].id : null;
          }

          return {
            threads: updatedThreads,
            messages: updatedMessages,
            currentThreadId: newCurrentThreadId,
          };
        });
      },

      /**
       * Update thread properties
       * @param {string} threadId - Thread ID to update
       * @param {Partial<Thread>} updates - Properties to update
       */
      updateThread: (threadId, updates) => {
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === threadId ? { ...thread, ...updates } : thread
          ),
        }));
      },

      // ============================================
      // Message Management Actions
      // ============================================

      /**
       * Add a message to a thread
       * @param {'user' | 'assistant' | 'system'} role - Message role
       * @param {string} content - Message content
       * @param {string} [threadId] - Thread ID (uses current if not provided)
       * @returns {string} New message ID
       */
      addMessage: (role, content, threadId) => {
        const state = get();
        let targetThreadId = threadId || state.currentThreadId;

        // Auto-create thread if none exists
        if (!targetThreadId) {
          targetThreadId = get().newThread();
        }

        const messageId = crypto.randomUUID();
        const timestamp = new Date().toISOString();
        const message = {
          id: messageId,
          role,
          content,
          timestamp,
          threadId: targetThreadId,
        };

        set((state) => ({
          messages: [...state.messages, message],
        }));

        // Update thread metadata - get fresh state after potential newThread() call
        const currentState = get();
        const thread = currentState.threads.find((t) => t.id === targetThreadId);
        if (thread) {
          get().updateThread(targetThreadId, {
            lastMessageAt: timestamp,
            messageCount: thread.messageCount + 1,
          });
        }

        return messageId;
      },

      /**
       * Update message content (triggers subscribers)
       * @param {string} messageId - Message ID
       * @param {string} content - New content
       */
      updateMessage: (messageId, content) => {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === messageId ? { ...msg, content } : msg
          ),
        }));
      },

      /**
       * Batched message update (minimal re-renders)
       * Use this during streaming to reduce update overhead
       * @param {string} messageId - Message ID
       * @param {string} content - New content
       */
      updateMessageBatched: (messageId, content) => {
        const state = get();
        const message = state.messages.find((m) => m.id === messageId);
        
        // Skip if content unchanged (optimization)
        if (message && message.content === content) return;
        
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === messageId ? { ...msg, content } : msg
          ),
        }));
      },

      /**
       * Clear all messages for a thread
       * @param {string} [threadId] - Thread ID (uses current if not provided)
       */
      clearMessages: (threadId) => {
        const targetThreadId = threadId || get().currentThreadId;
        if (!targetThreadId) return;

        set((state) => ({
          messages: state.messages.filter((m) => m.threadId !== targetThreadId),
        }));

        // Reset thread message count
        get().updateThread(targetThreadId, { messageCount: 0 });
      },

      /**
       * Get messages for a specific thread
       * @param {string} [threadId] - Thread ID (uses current if not provided)
       * @returns {Message[]} Sorted messages
       */
      getThreadMessages: (threadId) => {
        const targetThreadId = threadId || get().currentThreadId;
        if (!targetThreadId) return [];

        return get()
          .messages.filter((m) => m.threadId === targetThreadId)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      },

      // ============================================
      // API Key Management Actions
      // ============================================

      /**
       * Set Gemini API key
       * @param {string} key - API key
       */
      setApiKey: (key) => {
        if (typeof key === "string" && key.trim().length > 0) {
          set({ apiKey: key.trim() });
        } else {
          console.warn("Invalid API key format");
        }
      },

      /**
       * Get stored API key
       * @returns {string | null} API key
       */
      getApiKey: () => {
        return get().apiKey;
      },

      /**
       * Clear stored API key
       */
      clearApiKey: () => {
        set({ apiKey: null });
      },

      // ============================================
      // Loading State Management
      // ============================================

      /**
       * Toggle loading state during agent operations
       * @param {boolean} isLoading - Loading state
       */
      setLoading: (isLoading) => {
        set({ isLoading });
      },

      // ============================================
      // Helper Selectors
      // ============================================

      /**
       * Get current active thread
       * @returns {Thread | null} Current thread object
       */
      getCurrentThread: () => {
        const { currentThreadId, threads } = get();
        return threads.find((t) => t.id === currentThreadId) || null;
      },

      /**
       * Get recent threads sorted by last activity
       * @param {number} [limit=10] - Maximum threads to return
       * @returns {Thread[]} Sorted threads
       */
      getRecentThreads: (limit = 10) => {
        return [...get().threads]
          .sort(
            (a, b) =>
              new Date(b.lastMessageAt || b.createdAt).getTime() -
              new Date(a.lastMessageAt || a.createdAt).getTime()
          )
          .slice(0, limit);
      },

      // ============================================
      // Suggestion Management Actions
      // ============================================

      /**
       * Store generated suggestions
       * @param {Suggestion[]} suggestions - Array of suggestions
       */
      setSuggestions: (suggestions) => {
        set({
          suggestions,
          lastSuggestionTime: new Date().toISOString(),
          isSuggestionLoading: false,
        });
      },

      /**
       * Get current suggestions
       * @returns {Suggestion[]} Current suggestions
       */
      getSuggestions: () => {
        return get().suggestions;
      },

      /**
       * Dismiss a specific suggestion
       * @param {string} suggestionId - Suggestion ID to remove
       */
      dismissSuggestion: (suggestionId) => {
        set((state) => ({
          suggestions: state.suggestions.filter((s) => s.id !== suggestionId),
        }));
      },

      /**
       * Update suggestion settings
       * @param {Partial<Object>} settings - Settings to update
       */
      updateSuggestionSettings: (settings) => {
        set((state) => ({
          suggestionSettings: { ...state.suggestionSettings, ...settings },
        }));
      },

      /**
       * Set suggestion loading state
       * @param {boolean} isLoading - Loading state
       */
      setSuggestionLoading: (isLoading) => {
        set({ isSuggestionLoading: isLoading });
      },
    }),
    {
      name: "ai-chat-storage",
    }
  )
);
