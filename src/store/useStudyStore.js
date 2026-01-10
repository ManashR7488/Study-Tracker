import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * @typedef {Object} Subject
 * @property {string} id
 * @property {string} name
 * @property {string} color
 * @property {string} description
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Topic
 * @property {string} id
 * @property {string} name
 * @property {boolean} completed
 */

/**
 * @typedef {Object} Module
 * @property {string} id
 * @property {string} subjectId
 * @property {string} name
 * @property {Topic[]} topics
 * @property {number} progress
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} subjectId
 * @property {string} [moduleId]
 * @property {string} dueDate
 * @property {string} priority - 'low' | 'medium' | 'high'
 * @property {boolean} completed
 * @property {string} [completedAt]
 */

/**
 * @typedef {Object} StudySession
 * @property {string} id
 * @property {string} subjectId
 * @property {string} date
 * @property {number} duration - in minutes
 */

/**
 * @typedef {Object} ActiveSession
 * @property {string} id
 * @property {string} subjectId
 * @property {number} startTime - Timestamp when current segment started
 * @property {number} accumulatedTime - Time in ms accrued before current segment
 * @property {'running' | 'paused'} status
 * @property {number | null} lastPausedAt - Timestamp when paused
 * @property {boolean} [isPomodoro] - Whether this is a Pomodoro session
 * @property {'work' | 'break' | 'longBreak'} [pomodoroPhase] - Current Pomodoro phase
 * @property {number} [pomodoroCycle] - Current cycle number (1-based)
 */

/**
 * @typedef {Object} CalendarEvent
 * @property {string} id
 * @property {string} date - ISO date string YYYY-MM-DD
 * @property {string} title
 * @property {'exam' | 'holiday' | 'note'} type
 * @property {string} [description]
 * @property {string} [color]
 */

/**
 * @typedef {Object} StudyState
 * @property {Subject[]} subjects
 * @property {Module[]} modules
 * @property {Task[]} tasks
 * @property {StudySession[]} sessions
 * @property {ActiveSession | null} activeSession
 * @property {CalendarEvent[]} events
 * @property {boolean} pomodoroMode
 * @property {number} pomodoroTime
 * @property {number} breakTime
 * @property {number} pomodoroCycles
 * @property {Object} pomodoroSettings
 * @property {number} pomodoroSettings.workDuration
 * @property {number} pomodoroSettings.breakDuration
 * @property {number} pomodoroSettings.longBreakDuration
 * @property {number} pomodoroSettings.cyclesBeforeLongBreak
 * @property {Object} pomodoroState
 * @property {number} pomodoroState.currentCycle
 * @property {number} pomodoroState.completedCycles
 * @property {boolean} pomodoroState.isBreak
 *
 * @property {function(Subject): void} addSubject
 * @property {function(string, Partial<Subject>): void} updateSubject
 * @property {function(string): void} deleteSubject
 *
 * @property {function(Module): void} addModule
 * @property {function(string, Partial<Module>): void} updateModule
 * @property {function(string): void} deleteModule
 *
 * @property {function(Task): void} addTask
 * @property {function(string, Partial<Task>): void} updateTask
 * @property {function(string): void} toggleTaskComplete
 * @property {function(string): void} deleteTask
 *
 * @property {function(StudySession): void} addSession
 * @property {function(string, Partial<StudySession>): void} updateSession
 * @property {function(string): void} deleteSession
 * @property {function(string): void} startSession
 * @property {function(): void} pauseSession
 * @property {function(): void} resumeSession
 * @property {function(): void} endSession
 * @property {function(): void} cancelSession
 *
 * @property {function(Object): void} updatePomodoroSettings
 * @property {function(string): void} startPomodoro
 * @property {function(): void} pausePomodoro
 * @property {function(): void} resumePomodoro
 * @property {function(): void} completePomodoroPhase
 * @property {function(): void} endPomodoroSession
 *
 * @property {function(CalendarEvent): void} addEvent
 * @property {function(string, Partial<CalendarEvent>): void} updateEvent
 * @property {function(string): void} deleteEvent
 */

export const useStudyStore = create(
  persist(
    (set, get) => ({
      subjects: [],
      modules: [],
      tasks: [],
      sessions: [],
      activeSession: null,
      events: [],
      searchQuery: "",
      pomodoroMode: false,
      pomodoroTime: 25 * 60, // 25 minutes in seconds
      breakTime: 5 * 60, // 5 minutes in seconds
      pomodoroCycles: 0,
      pomodoroSettings: {
        workDuration: 25 * 60, // 25 minutes in seconds
        breakDuration: 5 * 60, // 5 minutes in seconds
        longBreakDuration: 15 * 60, // 15 minutes in seconds
        cyclesBeforeLongBreak: 4,
      },
      pomodoroState: {
        currentCycle: 0,
        completedCycles: 0,
        isBreak: false,
      },
      settings: {
        googleApiKey: "",
        groqApiKey: "",
        tavilyApiKey: "",
        userName: "Scholar",
      },
      // User State (mood, energy, focus, work mode)
      userState: {
        mood: 'neutral', // 'energized' | 'focused' | 'tired' | 'stressed' | 'neutral'
        energy: 3, // 1-5 scale
        focusQuality: 3, // 1-5 scale
        workMode: 'normal', // 'deep-focus' | 'light-review' | 'practice' | 'break' | 'normal'
        lastUpdated: null,
        customStatus: null, // e.g., "not in mood today", "late night work session"
        statusExpiresAt: null, // When custom status auto-resets
      },
      // User Preferences for AI suggestions
      userPreferences: {
        studyTimes: {
          morning: true, // 6am-12pm
          afternoon: true, // 12pm-6pm
          evening: true, // 6pm-10pm
          night: false, // 10pm-6am
        },
        breakFrequency: 'moderate', // 'frequent' | 'moderate' | 'minimal'
        suggestionTone: 'motivational', // 'motivational' | 'neutral' | 'direct'
        priorityFocus: 'balanced', // 'deadlines' | 'consistency' | 'balanced'
        difficultyPreference: 'moderate', // 'challenging' | 'moderate' | 'easy-first'
        notificationsEnabled: true,
        notificationTypes: {
          breaks: true,
          meals: true,
          sleep: true,
          exams: true,
          deadlines: true,
        },
      },
      // Suggestion feedback tracking
      suggestionFeedback: {
        actedOn: [], // IDs of suggestions user acted on
        dismissed: [], // IDs of suggestions user dismissed
        lastTrackedDate: null,
      },
      googleCalendarConnected: false,
      lastSyncTime: null,
      syncInProgress: false,
      syncProgress: { current: 0, total: 0, message: '' },
      selectedCalendarId: 'primary',
      availableCalendars: [],
      syncedItemIds: [],

      setSearchQuery: (query) => set({ searchQuery: query }),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      // User State Actions
      setUserMood: (mood) =>
        set((state) => ({
          userState: { 
            ...state.userState, 
            mood, 
            lastUpdated: Date.now() 
          },
        })),

      setEnergyLevel: (energy) =>
        set((state) => ({
          userState: { 
            ...state.userState, 
            energy, 
            lastUpdated: Date.now() 
          },
        })),

      setFocusQuality: (focusQuality) =>
        set((state) => ({
          userState: { 
            ...state.userState, 
            focusQuality, 
            lastUpdated: Date.now() 
          },
        })),

      setWorkMode: (workMode) =>
        set((state) => ({
          userState: { 
            ...state.userState, 
            workMode, 
            lastUpdated: Date.now() 
          },
        })),

      setCustomStatus: (customStatus, durationMinutes = null) => {
        const expiresAt = durationMinutes 
          ? Date.now() + (durationMinutes * 60 * 1000) 
          : null;
        
        set((state) => ({
          userState: { 
            ...state.userState, 
            customStatus,
            statusExpiresAt: expiresAt,
            lastUpdated: Date.now() 
          },
        }));
      },

      clearCustomStatus: () =>
        set((state) => ({
          userState: { 
            ...state.userState, 
            customStatus: null,
            statusExpiresAt: null,
            lastUpdated: Date.now() 
          },
        })),

      updateUserPreferences: (preferences) =>
        set((state) => ({
          userPreferences: { ...state.userPreferences, ...preferences },
        })),

      // Suggestion Feedback Actions
      trackSuggestionAction: (suggestionId, action) => // 'acted' | 'dismissed'
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          
          return {
            suggestionFeedback: {
              ...state.suggestionFeedback,
              [action === 'acted' ? 'actedOn' : 'dismissed']: [
                ...state.suggestionFeedback[action === 'acted' ? 'actedOn' : 'dismissed'],
                { id: suggestionId, timestamp: Date.now(), date: today }
              ],
              lastTrackedDate: today,
            },
          };
        }),

      getSuggestionFeedbackStats: () => {
        const state = useStudyStore.getState();
        const today = new Date().toISOString().split('T')[0];
        
        const todayActed = state.suggestionFeedback.actedOn.filter(
          item => item.date === today
        ).length;
        
        const todayDismissed = state.suggestionFeedback.dismissed.filter(
          item => item.date === today
        ).length;
        
        return {
          todayActed,
          todayDismissed,
          totalActed: state.suggestionFeedback.actedOn.length,
          totalDismissed: state.suggestionFeedback.dismissed.length,
          actionRate: state.suggestionFeedback.actedOn.length / 
            (state.suggestionFeedback.actedOn.length + state.suggestionFeedback.dismissed.length || 1),
        };
      },

      updatePomodoroSettings: (settings) =>
        set((state) => ({
          pomodoroSettings: { ...state.pomodoroSettings, ...settings },
        })),

      // Subject Actions
      addSubject: (subject) =>
        set((state) => ({ subjects: [...state.subjects, subject] })),
      updateSubject: (id, updatedSubject) =>
        set((state) => ({
          subjects: state.subjects.map((sub) =>
            sub.id === id ? { ...sub, ...updatedSubject } : sub
          ),
        })),
      deleteSubject: (id) =>
        set((state) => ({
          subjects: state.subjects.filter((sub) => sub.id !== id),
          modules: state.modules.filter((mod) => mod.subjectId !== id),
          tasks: state.tasks.filter((task) => task.subjectId !== id),
        })),

      // Module Actions
      addModule: (module) =>
        set((state) => ({ modules: [...state.modules, module] })),
      updateModule: (id, updatedModule) =>
        set((state) => ({
          modules: state.modules.map((mod) =>
            mod.id === id ? { ...mod, ...updatedModule } : mod
          ),
        })),
      deleteModule: (id) =>
        set((state) => ({
          modules: state.modules.filter((mod) => mod.id !== id),
          tasks: state.tasks.filter((task) => task.moduleId !== id),
        })),

      // Task Actions
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updatedTask) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updatedTask } : task
          ),
        })),
      toggleTaskComplete: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  completedAt: !task.completed
                    ? new Date().toISOString()
                    : undefined,
                }
              : task
          ),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      // Session Actions
      addSession: (session) =>
        set((state) => ({ sessions: [...state.sessions, session] })),

      updateSession: (id, updatedSession) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === id ? { ...s, ...updatedSession } : s
          ),
        })),

      deleteSession: (id) =>
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== id),
        })),

      startSession: (subjectId) =>
        set({
          activeSession: {
            id: crypto.randomUUID(),
            subjectId,
            startTime: Date.now(),
            accumulatedTime: 0,
            status: "running",
            lastPausedAt: null,
          },
        }),

      pauseSession: () =>
        set((state) => {
          if (!state.activeSession || state.activeSession.status === "paused")
            return state;
          const now = Date.now();
          const elapsed = now - state.activeSession.startTime;
          return {
            activeSession: {
              ...state.activeSession,
              status: "paused",
              lastPausedAt: now,
              accumulatedTime: state.activeSession.accumulatedTime + elapsed,
              startTime: null, // Clear start time as it's paused
            },
          };
        }),

      resumeSession: () =>
        set((state) => {
          if (!state.activeSession || state.activeSession.status === "running")
            return state;
          return {
            activeSession: {
              ...state.activeSession,
              status: "running",
              startTime: Date.now(),
              lastPausedAt: null,
            },
          };
        }),

      endSession: () => {
        const state = get();
        if (!state.activeSession) return;

        let totalDurationMs = state.activeSession.accumulatedTime;
        if (state.activeSession.status === "running") {
          totalDurationMs += Date.now() - state.activeSession.startTime;
        }

        const minutes = Math.max(1, Math.round(totalDurationMs / 1000 / 60)); // Min 1 minute

        const now = new Date();
        const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        set((state) => ({
          sessions: [
            ...state.sessions,
            {
              id: state.activeSession.id,
              subjectId: state.activeSession.subjectId,
              date: date,
              duration: minutes,
            },
          ],
          activeSession: null,
        }));
      },

      cancelSession: () => set({ activeSession: null }),

      // Pomodoro Actions
      startPomodoro: (subjectId) =>
        set({
          pomodoroMode: true,
          pomodoroCycles: 0,
          pomodoroState: {
            currentCycle: 1,
            completedCycles: 0,
            isBreak: false,
          },
          activeSession: {
            id: crypto.randomUUID(),
            subjectId,
            startTime: Date.now(),
            accumulatedTime: 0,
            status: "running",
            lastPausedAt: null,
            isPomodoro: true,
            pomodoroPhase: "work",
            pomodoroCycle: 1,
          },
        }),

      pausePomodoro: () =>
        set((state) => {
          if (!state.activeSession || !state.activeSession.isPomodoro || state.activeSession.status === "paused")
            return state;
          const now = Date.now();
          const elapsed = now - state.activeSession.startTime;
          return {
            activeSession: {
              ...state.activeSession,
              status: "paused",
              lastPausedAt: now,
              accumulatedTime: state.activeSession.accumulatedTime + elapsed,
              startTime: null,
            },
          };
        }),

      resumePomodoro: () =>
        set((state) => {
          if (!state.activeSession || !state.activeSession.isPomodoro || state.activeSession.status === "running")
            return state;
          return {
            activeSession: {
              ...state.activeSession,
              status: "running",
              startTime: Date.now(),
              lastPausedAt: null,
            },
          };
        }),

      completePomodoroPhase: () => {
        const state = get();
        if (!state.activeSession || !state.activeSession.isPomodoro) return;

        const { pomodoroSettings, pomodoroState, activeSession } = state;
        const isWorkPhase = activeSession.pomodoroPhase === "work";

        // Calculate total duration for current phase
        let totalDurationMs = activeSession.accumulatedTime;
        if (activeSession.status === "running") {
          totalDurationMs += Date.now() - activeSession.startTime;
        }

        // If work phase completed, log session
        if (isWorkPhase) {
          const minutes = Math.max(1, Math.round(totalDurationMs / 1000 / 60));
          const now = new Date();
          const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

          set((state) => ({
            sessions: [
              ...state.sessions,
              {
                id: crypto.randomUUID(),
                subjectId: activeSession.subjectId,
                date: date,
                duration: minutes,
              },
            ],
            pomodoroCycles: state.pomodoroCycles + 1,
          }));
        }

        // Determine next phase
        const completedCycles = isWorkPhase ? pomodoroState.completedCycles + 1 : pomodoroState.completedCycles;
        const shouldTakeLongBreak = completedCycles > 0 && completedCycles % pomodoroSettings.cyclesBeforeLongBreak === 0;
        
        let nextPhase;
        if (isWorkPhase) {
          nextPhase = shouldTakeLongBreak ? "longBreak" : "break";
        } else {
          nextPhase = "work";
        }

        const nextCycle = nextPhase === "work" ? pomodoroState.currentCycle + 1 : pomodoroState.currentCycle;

        // Start next phase
        set({
          pomodoroState: {
            currentCycle: nextCycle,
            completedCycles: completedCycles,
            isBreak: nextPhase !== "work",
          },
          activeSession: {
            id: crypto.randomUUID(),
            subjectId: activeSession.subjectId,
            startTime: Date.now(),
            accumulatedTime: 0,
            status: "running",
            lastPausedAt: null,
            isPomodoro: true,
            pomodoroPhase: nextPhase,
            pomodoroCycle: nextCycle,
          },
        });
      },

      endPomodoroSession: () => {
        const state = get();
        if (!state.activeSession || !state.activeSession.isPomodoro) return;

        // If ending during work phase, log the session
        if (state.activeSession.pomodoroPhase === "work") {
          let totalDurationMs = state.activeSession.accumulatedTime;
          if (state.activeSession.status === "running") {
            totalDurationMs += Date.now() - state.activeSession.startTime;
          }

          const minutes = Math.max(1, Math.round(totalDurationMs / 1000 / 60));
          const now = new Date();
          const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

          set((state) => ({
            sessions: [
              ...state.sessions,
              {
                id: state.activeSession.id,
                subjectId: state.activeSession.subjectId,
                date: date,
                duration: minutes,
              },
            ],
          }));
        }

        // Reset Pomodoro state
        set({
          pomodoroMode: false,
          pomodoroCycles: 0,
          pomodoroState: {
            currentCycle: 0,
            completedCycles: 0,
            isBreak: false,
          },
          activeSession: null,
        });
      },

      // Calendar Events Actions
      addEvent: (event) =>
        set((state) => ({ events: [...state.events, event] })),
      updateEvent: (id, updatedEvent) =>
        set((state) => ({
          events: state.events.map((e) =>
            e.id === id ? { ...e, ...updatedEvent } : e
          ),
        })),
      deleteEvent: (id) =>
        set((state) => ({ events: state.events.filter((e) => e.id !== id) })),

      // Export/Import Actions
      exportData: () => {
        const state = get();
        return JSON.stringify(
          {
            subjects: state.subjects,
            modules: state.modules,
            tasks: state.tasks,
            sessions: state.sessions,
            activeSession: state.activeSession,
            events: state.events,
            searchQuery: state.searchQuery,
            pomodoroMode: state.pomodoroMode,
            pomodoroTime: state.pomodoroTime,
            breakTime: state.breakTime,
            pomodoroCycles: state.pomodoroCycles,
            pomodoroSettings: state.pomodoroSettings,
            pomodoroState: state.pomodoroState,
            settings: state.settings,
            userState: state.userState,
            userPreferences: state.userPreferences,
            suggestionFeedback: state.suggestionFeedback,
            googleCalendarConnected: state.googleCalendarConnected,
            selectedCalendarId: state.selectedCalendarId,
            availableCalendars: state.availableCalendars,
            lastSyncTime: state.lastSyncTime,
            syncedItemIds: state.syncedItemIds,
            exportedAt: new Date().toISOString(),
          },
          null,
          2
        );
      },

      importData: (data) => {
        try {
          // Validate required fields
          if (
            !Array.isArray(data.subjects) ||
            !Array.isArray(data.modules) ||
            !Array.isArray(data.tasks)
          ) {
            throw new Error('Invalid data format: missing required arrays');
          }
          const currentState = get();
          set({
            subjects: data.subjects || [],
            modules: data.modules || [],
            tasks: data.tasks || [],
            sessions: data.sessions || [],
            activeSession: data.activeSession || null,
            events: data.events || [],
            searchQuery: data.searchQuery || '',
            pomodoroMode: data.pomodoroMode ?? false,
            pomodoroTime: data.pomodoroTime ?? currentState.pomodoroTime,
            breakTime: data.breakTime ?? currentState.breakTime,
            pomodoroCycles: data.pomodoroCycles ?? 0,
            pomodoroSettings: data.pomodoroSettings || currentState.pomodoroSettings,
            pomodoroState: data.pomodoroState || currentState.pomodoroState,
            settings: data.settings || currentState.settings,
            userState: data.userState || currentState.userState,
            userPreferences: data.userPreferences || currentState.userPreferences,
            suggestionFeedback: data.suggestionFeedback || currentState.suggestionFeedback,
            // Note: googleCalendarConnected is intentionally not restored - user must reconnect for security
            // OAuth tokens are managed by gapi and cannot be exported/imported
            selectedCalendarId: data.selectedCalendarId || 'primary',
            availableCalendars: data.availableCalendars || [],
            lastSyncTime: data.lastSyncTime || null,
            syncedItemIds: data.syncedItemIds || [],
          });
          return { success: true };
        } catch (error) {
          return { success: false, error: error.message };
        }
      },

      // Google Calendar Sync Actions
      setGoogleCalendarConnected: (status) => {
        set({ googleCalendarConnected: status });
        localStorage.setItem('google-calendar-connected', status.toString());
      },

      setSelectedCalendarId: (calendarId) => {
        set({ selectedCalendarId: calendarId });
      },

      fetchCalendarList: async () => {
        const { gapi } = window;
        if (!gapi || !gapi.client || !gapi.client.calendar) {
          return { success: false, error: 'Google Calendar API not initialized' };
        }

        const { isSignedIn } = await import('../utils/googleCalendarAuth');
        if (!isSignedIn()) {
          return { success: false, error: 'Not connected to Google Calendar' };
        }

        try {
          const response = await gapi.client.calendar.calendarList.list();
          const calendars = response.result.items || [];
          
          set({ availableCalendars: calendars });
          
          // Set primary calendar as default if not already set
          const state = get();
          if (state.selectedCalendarId === 'primary' && calendars.length > 0) {
            const primaryCalendar = calendars.find(cal => cal.primary) || calendars[0];
            set({ selectedCalendarId: primaryCalendar.id });
          }
          
          return { success: true, calendars };
        } catch (error) {
          return { success: false, error: error.message || 'Failed to fetch calendar list' };
        }
      },

      syncToGoogleCalendar: async () => {
        const { gapi } = window;
        if (!gapi || !gapi.client || !gapi.client.calendar) {
          return { success: false, error: 'Google Calendar API not initialized' };
        }

        const { isSignedIn } = await import('../utils/googleCalendarAuth');
        if (!isSignedIn()) {
          return { success: false, error: 'Not connected to Google Calendar' };
        }

        set({ syncInProgress: true, syncProgress: { current: 0, total: 0, message: 'Starting sync...' } });

        try {
          const state = get();
          const { events, tasks, selectedCalendarId } = state;
          const calendarId = selectedCalendarId || 'primary';
          
          // Get existing Google Calendar events to check for duplicates
          const existingEvents = await gapi.client.calendar.events.list({
            calendarId: calendarId,
            timeMin: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            timeMax: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
            singleEvents: true,
          });

          const existingStudyTrackerEvents = {};
          if (existingEvents.result.items) {
            existingEvents.result.items.forEach(event => {
              const studyTrackerEventId = event.extendedProperties?.private?.studyTrackerEventId;
              if (studyTrackerEventId) {
                existingStudyTrackerEvents[studyTrackerEventId] = event.id;
              }
            });
          }

          let syncedCount = 0;
          const totalItems = events.length + tasks.filter(t => !t.completed).length;
          set({ syncProgress: { current: 0, total: totalItems, message: 'Syncing events...' } });

          // Sync events
          for (const event of events) {
            set(state => ({
              syncProgress: {
                ...state.syncProgress,
                current: state.syncProgress.current + 1,
                message: `Syncing event: ${event.title}`
              }
            }));

            const googleEvent = {
              summary: event.title,
              description: event.description || '',
              start: { date: event.date },
              end: { date: event.date },
              colorId: event.type === 'exam' ? '11' : event.type === 'holiday' ? '10' : '1',
              extendedProperties: {
                private: {
                  studyTrackerEventId: event.id,
                  studyTrackerType: 'event'
                }
              }
            };

            try {
              const existingGoogleEventId = existingStudyTrackerEvents[event.id];
              if (existingGoogleEventId) {
                // Update existing event
                await gapi.client.calendar.events.update({
                  calendarId: calendarId,
                  eventId: existingGoogleEventId,
                  resource: googleEvent
                });
              } else {
                // Insert new event
                await gapi.client.calendar.events.insert({
                  calendarId: calendarId,
                  resource: googleEvent
                });
              }
              syncedCount++;
            } catch (error) {
              console.error(`Failed to sync event ${event.title}:`, error);
            }
          }

          // Sync incomplete tasks as all-day events
          const incompleteTasks = tasks.filter(t => !t.completed);
          for (const task of incompleteTasks) {
            set(state => ({
              syncProgress: {
                ...state.syncProgress,
                current: state.syncProgress.current + 1,
                message: `Syncing task: ${task.title}`
              }
            }));

            const subject = state.subjects.find(s => s.id === task.subjectId);
            const googleEvent = {
              summary: `📝 ${task.title}`,
              description: `Task from Study Tracker\nSubject: ${subject?.name || 'Unknown'}\nPriority: ${task.priority}\n\n${task.description || ''}`,
              start: { date: task.dueDate },
              end: { date: task.dueDate },
              colorId: task.priority === 'high' ? '11' : task.priority === 'medium' ? '5' : '1',
              extendedProperties: {
                private: {
                  studyTrackerEventId: task.id,
                  studyTrackerType: 'task'
                }
              }
            };

            try {
              const existingGoogleEventId = existingStudyTrackerEvents[task.id];
              if (existingGoogleEventId) {
                await gapi.client.calendar.events.update({
                  calendarId: calendarId,
                  eventId: existingGoogleEventId,
                  resource: googleEvent
                });
              } else {
                await gapi.client.calendar.events.insert({
                  calendarId: calendarId,
                  resource: googleEvent
                });
              }
              syncedCount++;
            } catch (error) {
              console.error(`Failed to sync task ${task.title}:`, error);
            }
          }

          // Update syncedItemIds with all pushed items
          const pushedItemIds = [
            ...events.map(e => e.id),
            ...incompleteTasks.map(t => t.id)
          ];

          set({
            lastSyncTime: new Date().toISOString(),
            syncInProgress: false,
            syncProgress: { current: 0, total: 0, message: '' },
            syncedItemIds: pushedItemIds
          });

          return { success: true, synced: syncedCount };
        } catch (error) {
          set({
            syncInProgress: false,
            syncProgress: { current: 0, total: 0, message: '' }
          });

          // Handle rate limits
          if (error.status === 429) {
            return { success: false, error: 'Rate limit exceeded. Please try again later.' };
          }

          return { success: false, error: error.message || 'Failed to sync to Google Calendar' };
        }
      },

      fetchFromGoogleCalendar: async () => {
        const { gapi } = window;
        if (!gapi || !gapi.client || !gapi.client.calendar) {
          return { success: false, error: 'Google Calendar API not initialized' };
        }

        const { isSignedIn } = await import('../utils/googleCalendarAuth');
        if (!isSignedIn()) {
          return { success: false, error: 'Not connected to Google Calendar' };
        }

        set({ syncInProgress: true, syncProgress: { current: 0, total: 0, message: 'Fetching from Google Calendar...' } });

        try {
          const state = get();
          const { selectedCalendarId, syncedItemIds } = state;
          const calendarId = selectedCalendarId || 'primary';
          
          // Fetch events from the last 30 days to 90 days in the future
          const response = await gapi.client.calendar.events.list({
            calendarId: calendarId,
            timeMin: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            timeMax: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            singleEvents: true,
            orderBy: 'startTime',
            showDeleted: true // Include cancelled events to detect deletions
          });

          const googleEvents = response.result.items || [];
          const studyTrackerEvents = googleEvents.filter(
            event => event.extendedProperties?.private?.studyTrackerType
          );

          set({ syncProgress: { current: 0, total: studyTrackerEvents.length, message: 'Processing events...' } });

          let importedCount = 0;
          let updatedCount = 0;
          let deletedCount = 0;
          const newEvents = [];
          const newTasks = [];
          const updatedEvents = [];
          const updatedTasks = [];
          const currentSyncedIds = [];

          for (const googleEvent of studyTrackerEvents) {
            set(state => ({
              syncProgress: {
                ...state.syncProgress,
                current: state.syncProgress.current + 1,
                message: `Processing: ${googleEvent.summary || 'Untitled'}`
              }
            }));

            const studyTrackerEventId = googleEvent.extendedProperties.private.studyTrackerEventId;
            const studyTrackerType = googleEvent.extendedProperties.private.studyTrackerType;
            
            // Check if event is cancelled/deleted
            if (googleEvent.status === 'cancelled') {
              // Remove from local store if exists
              if (studyTrackerType === 'event') {
                const eventExists = state.events.some(e => e.id === studyTrackerEventId);
                if (eventExists) {
                  set(state => ({
                    events: state.events.filter(e => e.id !== studyTrackerEventId)
                  }));
                  deletedCount++;
                }
              } else if (studyTrackerType === 'task') {
                const taskExists = state.tasks.some(t => t.id === studyTrackerEventId);
                if (taskExists) {
                  set(state => ({
                    tasks: state.tasks.filter(t => t.id !== studyTrackerEventId)
                  }));
                  deletedCount++;
                }
              }
              continue; // Skip processing cancelled events
            }
            
            // Track this as a currently synced item
            currentSyncedIds.push(studyTrackerEventId);

            if (studyTrackerType === 'event') {
              const existingEventIndex = state.events.findIndex(e => e.id === studyTrackerEventId);
              
              if (existingEventIndex === -1) {
                // New event - add to local store
                const localEvent = {
                  id: studyTrackerEventId,
                  date: googleEvent.start.date || googleEvent.start.dateTime?.split('T')[0],
                  title: googleEvent.summary,
                  description: googleEvent.description || '',
                  type: googleEvent.colorId === '11' ? 'exam' : googleEvent.colorId === '10' ? 'holiday' : 'note',
                  updatedAt: googleEvent.updated,
                };
                newEvents.push(localEvent);
                importedCount++;
              } else {
                // Existing event - check if Google version is newer
                const localEvent = state.events[existingEventIndex];
                const googleUpdated = new Date(googleEvent.updated).getTime();
                const localUpdated = localEvent.updatedAt ? new Date(localEvent.updatedAt).getTime() : 0;
                
                if (googleUpdated > localUpdated) {
                  // Update local event with Google version
                  const updatedEvent = {
                    ...localEvent,
                    date: googleEvent.start.date || googleEvent.start.dateTime?.split('T')[0],
                    title: googleEvent.summary,
                    description: googleEvent.description || '',
                    type: googleEvent.colorId === '11' ? 'exam' : googleEvent.colorId === '10' ? 'holiday' : 'note',
                    updatedAt: googleEvent.updated,
                  };
                  updatedEvents.push({ index: existingEventIndex, event: updatedEvent });
                  updatedCount++;
                }
              }
            } else if (studyTrackerType === 'task') {
              const existingTaskIndex = state.tasks.findIndex(t => t.id === studyTrackerEventId);
              
              if (existingTaskIndex === -1) {
                // New task - add to local store
                const localTask = {
                  id: studyTrackerEventId,
                  title: googleEvent.summary.replace('📝 ', ''),
                  description: googleEvent.description || '',
                  dueDate: googleEvent.start.date || googleEvent.start.dateTime?.split('T')[0],
                  priority: googleEvent.colorId === '11' ? 'high' : googleEvent.colorId === '5' ? 'medium' : 'low',
                  completed: false,
                  subjectId: '', // Will need to be set manually by user
                  updatedAt: googleEvent.updated,
                };
                newTasks.push(localTask);
                importedCount++;
              } else {
                // Existing task - check if Google version is newer
                const localTask = state.tasks[existingTaskIndex];
                const googleUpdated = new Date(googleEvent.updated).getTime();
                const localUpdated = localTask.updatedAt ? new Date(localTask.updatedAt).getTime() : 0;
                
                if (googleUpdated > localUpdated) {
                  // Update local task with Google version
                  const updatedTask = {
                    ...localTask,
                    title: googleEvent.summary.replace('📝 ', ''),
                    description: googleEvent.description || '',
                    dueDate: googleEvent.start.date || googleEvent.start.dateTime?.split('T')[0],
                    priority: googleEvent.colorId === '11' ? 'high' : googleEvent.colorId === '5' ? 'medium' : 'low',
                    updatedAt: googleEvent.updated,
                  };
                  updatedTasks.push({ index: existingTaskIndex, task: updatedTask });
                  updatedCount++;
                }
              }
            }
          }

          // Detect local items that were deleted from Google (previously synced but now missing)
          const deletedLocalEventIds = syncedItemIds.filter(
            id => !currentSyncedIds.includes(id) && state.events.some(e => e.id === id)
          );
          const deletedLocalTaskIds = syncedItemIds.filter(
            id => !currentSyncedIds.includes(id) && state.tasks.some(t => t.id === id)
          );

          // Apply all changes in one update
          set(state => {
            let updatedEventsArray = [...state.events];
            let updatedTasksArray = [...state.tasks];
            
            // Add new items
            if (newEvents.length > 0) {
              updatedEventsArray = [...updatedEventsArray, ...newEvents];
            }
            if (newTasks.length > 0) {
              updatedTasksArray = [...updatedTasksArray, ...newTasks];
            }
            
            // Update existing items
            updatedEvents.forEach(({ index, event }) => {
              updatedEventsArray[index] = event;
            });
            updatedTasks.forEach(({ index, task }) => {
              updatedTasksArray[index] = task;
            });
            
            // Remove deleted items
            if (deletedLocalEventIds.length > 0) {
              updatedEventsArray = updatedEventsArray.filter(e => !deletedLocalEventIds.includes(e.id));
              deletedCount += deletedLocalEventIds.length;
            }
            if (deletedLocalTaskIds.length > 0) {
              updatedTasksArray = updatedTasksArray.filter(t => !deletedLocalTaskIds.includes(t.id));
              deletedCount += deletedLocalTaskIds.length;
            }
            
            return {
              events: updatedEventsArray,
              tasks: updatedTasksArray,
              syncedItemIds: currentSyncedIds,
            };
          });

          set({
            lastSyncTime: new Date().toISOString(),
            syncInProgress: false,
            syncProgress: { current: 0, total: 0, message: '' }
          });

          return { 
            success: true, 
            imported: importedCount,
            updated: updatedCount,
            deleted: deletedCount
          };
        } catch (error) {
          set({
            syncInProgress: false,
            syncProgress: { current: 0, total: 0, message: '' }
          });

          if (error.status === 429) {
            return { success: false, error: 'Rate limit exceeded. Please try again later.' };
          }

          return { success: false, error: error.message || 'Failed to fetch from Google Calendar' };
        }
      },

      disconnectGoogleCalendar: async () => {
        try {
          const { signOutFromGoogle } = await import('../utils/googleCalendarAuth');
          const result = await signOutFromGoogle();
          
          if (result.success) {
            set({
              googleCalendarConnected: false,
              lastSyncTime: null,
            });
            return { success: true };
          }
          
          return result;
        } catch (error) {
          return { success: false, error: error.message };
        }
      },
    }),
    {
      name: "study-tracker-storage", // name of the item in the storage (must be unique)
    }
  )
);
