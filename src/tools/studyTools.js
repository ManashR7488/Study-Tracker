import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { useStudyStore } from "../store/useStudyStore.js";
import { useSharedAIContext } from "../store/useSharedAIContext.js";

import { searchWeb } from "./webSearch.js";
import { generateQuiz, createFlashcards } from "./educationTools.js";

/**
 * LangChain Tools for Study Tracker

 * 
 * Bridges LangChain agent capabilities with Zustand store operations.
 * Each tool wraps a store action with Zod schema validation.
 * 
 * Available tools:
 * - createSubject: Add new subject
 * - listSubjects: View all subjects
 * - deleteSubject: Remove subject (cascades to modules/tasks)
 * - createModule: Add module with topics to subject
 * - listModules: View modules (optionally filtered by subject)
 * - createTask: Create task with due date and priority
 * - listTasks: View tasks (filtered by completion/subject)
 * - createSession: Log study session with duration
 * - getStudyStats: Calculate study statistics
 * - parseSyllabus: Parse pasted syllabus text into subjects/modules/topics
 * - explainTopic: Get explanation of a topic
 * - getCurrentDateTime: Get current date and time
 * - createEvent: Add exams, holidays, or study notes to the calendar
 * - listEvents: View upcoming events
 * - deleteEvent: Remove events
 * - searchWeb: Search the web for information
 * - generateQuiz: Generate a practice quiz
 * - createFlashcards: Create flashcards for a topic
 */

// Predefined color palette for subjects (same as useStudyStore)
const SUBJECT_COLORS = [
  '#4F46E5', // Indigo
  '#7C3AED', // Purple
  '#DB2777', // Pink
  '#DC2626', // Red
  '#D97706', // Amber
  '#059669', // Emerald
  '#0891B2', // Cyan
  '#2563EB', // Blue
];

/**
 * Format date to YYYY-MM-DD using local time
 * @param {Date} date - Date object
 * @returns {string} Date string in YYYY-MM-DD format
 */
function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse flexible date formats to YYYY-MM-DD
 * @param {string} input - Date string (YYYY-MM-DD, today, tomorrow, next week, DD/MM/YYYY)
 * @returns {string} ISO date string (YYYY-MM-DD)
 */
function parseFlexibleDate(input) {
  const now = new Date();
  const lowerInput = input.toLowerCase().trim();

  // Handle relative dates
  if (lowerInput === 'today') {
    return formatLocalDate(now);
  }

  if (lowerInput === 'tomorrow') {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatLocalDate(tomorrow);
  }

  if (lowerInput === 'yesterday') {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return formatLocalDate(yesterday);
  }

  if (lowerInput === 'next week') {
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);
    return formatLocalDate(nextWeek);
  }

  // Handle YYYY-MM-DD format (already correct)
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return input;
  }

  // Handle DD/MM/YYYY format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    const [day, month, year] = input.split('/');
    return `${year}-${month}-${day}`;
  }

  // Try parsing as ISO string
  try {
    const date = new Date(input);
    if (!isNaN(date.getTime())) {
      return formatLocalDate(date);
    }
  } catch (e) {
    // Fall through to default
  }

  // Default to today if parsing fails
  return formatLocalDate(now);
}

// ============================================
// Subject Management Tools
// ============================================

/**
 * Create a new subject
 */
export const createSubject = tool(
  async ({ name, color, description }) => {
    const id = crypto.randomUUID();
    const subjectColor = color || SUBJECT_COLORS[0]; // Default to Indigo
    const createdAt = new Date().toISOString();

    useStudyStore.getState().addSubject({
      id,
      name,
      color: subjectColor,
      description: description || '',
      createdAt,
    });

    return `Subject "${name}" created successfully with ID ${id}`;
  },
  {
    name: "createSubject",
    description: "Create a new subject with optional color and description",
    schema: z.object({
      name: z.string().describe("Subject name"),
      color: z.string().optional().describe("Hex color code (e.g., #4F46E5)"),
      description: z.string().optional().describe("Subject description"),
    }),
  }
);

/**
 * List all subjects
 */
export const listSubjects = tool(
  async () => {
    const subjects = useStudyStore.getState().subjects;
    return JSON.stringify(subjects.map(s => ({
      id: s.id,
      name: s.name,
      color: s.color,
      description: s.description,
    })), null, 2);
  },
  {
    name: "listSubjects",
    description: "Get list of all subjects",
    schema: z.object({}),
  }
);

/**
 * Delete a subject (cascades to modules/tasks)
 */
export const deleteSubject = tool(
  async ({ subjectId }) => {
    const subjects = useStudyStore.getState().subjects;
    const subject = subjects.find(s => s.id === subjectId);

    if (!subject) {
      return `Subject with ID ${subjectId} not found`;
    }

    useStudyStore.getState().deleteSubject(subjectId);
    return `Subject "${subject.name}" deleted successfully (including all associated modules and tasks)`;
  },
  {
    name: "deleteSubject",
    description: "Delete a subject and all its associated modules and tasks",
    schema: z.object({
      subjectId: z.string().describe("Subject ID to delete"),
    }),
  }
);

// ============================================
// Module Management Tools
// ============================================

/**
 * Create a new module with topics
 */
export const createModule = tool(
  async ({ subjectId, name, topics }) => {
    const subjects = useStudyStore.getState().subjects;
    const subject = subjects.find(s => s.id === subjectId);

    if (!subject) {
      return `Subject with ID ${subjectId} not found`;
    }

    const id = crypto.randomUUID();
    const moduleTopics = (topics || []).map(topicName => ({
      id: crypto.randomUUID(),
      name: topicName,
      completed: false,
    }));

    useStudyStore.getState().addModule({
      id,
      subjectId,
      name,
      topics: moduleTopics,
      progress: 0,
    });

    return `Module "${name}" created in subject "${subject.name}" with ${moduleTopics.length} topics`;
  },
  {
    name: "createModule",
    description: "Create a new module with topics for a subject",
    schema: z.object({
      subjectId: z.string().describe("Subject ID to add module to"),
      name: z.string().describe("Module name"),
      topics: z.array(z.string()).optional().describe("Array of topic names"),
    }),
  }
);

/**
 * List modules (optionally filtered by subject)
 */
export const listModules = tool(
  async ({ subjectId }) => {
    const modules = useStudyStore.getState().modules;
    const subjects = useStudyStore.getState().subjects;

    let filteredModules = modules;
    if (subjectId) {
      filteredModules = modules.filter(m => m.subjectId === subjectId);
    }

    const modulesWithSubjects = filteredModules.map(m => {
      const subject = subjects.find(s => s.id === m.subjectId);
      return {
        id: m.id,
        name: m.name,
        subjectName: subject?.name || 'Unknown',
        subjectId: m.subjectId,
        topicCount: m.topics.length,
        progress: m.progress,
        topics: m.topics,
      };
    });

    return JSON.stringify(modulesWithSubjects, null, 2);
  },
  {
    name: "listModules",
    description: "Get list of modules, optionally filtered by subject",
    schema: z.object({
      subjectId: z.string().optional().describe("Optional subject ID to filter by"),
    }),
  }
);

// ============================================
// Task Management Tools
// ============================================

/**
 * Create a new task
 */
export const createTask = tool(
  async ({ title, description, subjectId, moduleId, dueDate, priority }) => {
    // Validate subject if provided
    if (subjectId) {
      const subjects = useStudyStore.getState().subjects;
      const subject = subjects.find(s => s.id === subjectId);
      if (!subject) {
        return `Subject with ID ${subjectId} not found`;
      }
    }

    // Validate module if provided
    if (moduleId) {
      const modules = useStudyStore.getState().modules;
      const module = modules.find(m => m.id === moduleId);
      if (!module) {
        return `Module with ID ${moduleId} not found`;
      }
    }

    const id = crypto.randomUUID();
    const parsedDueDate = parseFlexibleDate(dueDate);

    useStudyStore.getState().addTask({
      id,
      title,
      description: description || '',
      subjectId: subjectId || null,
      moduleId: moduleId || null,
      dueDate: parsedDueDate,
      priority: priority || 'medium',
      completed: false,
    });

    return `Task "${title}" created successfully with due date ${parsedDueDate}`;
  },
  {
    name: "createTask",
    description: "Create a new task with due date and priority",
    schema: z.object({
      title: z.string().describe("Task title"),
      description: z.string().optional().describe("Task description"),
      subjectId: z.string().optional().describe("Subject ID to link task to"),
      moduleId: z.string().optional().describe("Module ID to link task to"),
      dueDate: z.string().describe("Due date (YYYY-MM-DD, 'today', 'tomorrow', 'next week')"),
      priority: z.enum(['low', 'medium', 'high']).default('medium').describe("Task priority"),
    }),
  }
);

/**
 * List tasks (filtered by completion status and/or subject)
 */
export const listTasks = tool(
  async ({ completed, subjectId }) => {
    const tasks = useStudyStore.getState().tasks;
    const subjects = useStudyStore.getState().subjects;
    const modules = useStudyStore.getState().modules;

    let filteredTasks = tasks;

    if (typeof completed === 'boolean') {
      filteredTasks = filteredTasks.filter(t => t.completed === completed);
    }

    if (subjectId) {
      filteredTasks = filteredTasks.filter(t => t.subjectId === subjectId);
    }

    const tasksWithDetails = filteredTasks.map(t => {
      const subject = subjects.find(s => s.id === t.subjectId);
      const module = modules.find(m => m.id === t.moduleId);
      return {
        id: t.id,
        title: t.title,
        description: t.description,
        subjectName: subject?.name || 'None',
        moduleName: module?.name || 'None',
        dueDate: t.dueDate,
        priority: t.priority,
        completed: t.completed,
      };
    });

    return JSON.stringify(tasksWithDetails, null, 2);
  },
  {
    name: "listTasks",
    description: "Get list of tasks, optionally filtered by completion status and subject",
    schema: z.object({
      completed: z.boolean().optional().describe("Filter by completion status"),
      subjectId: z.string().optional().describe("Filter by subject ID"),
    }),
  }
);

// ============================================
// Session Management Tools
// ============================================

/**
 * Create a study session
 */
export const createSession = tool(
  async ({ subjectId, date, duration }) => {
    const subjects = useStudyStore.getState().subjects;
    const subject = subjects.find(s => s.id === subjectId);

    if (!subject) {
      return `Subject with ID ${subjectId} not found`;
    }

    if (duration <= 0) {
      return `Duration must be greater than 0 minutes`;
    }

    const id = crypto.randomUUID();
    const parsedDate = parseFlexibleDate(date);

    useStudyStore.getState().addSession({
      id,
      subjectId,
      date: parsedDate,
      duration,
    });

    return `Study session logged for "${subject.name}" on ${parsedDate} (${duration} minutes)`;
  },
  {
    name: "createSession",
    description: "Log a study session with duration in minutes",
    schema: z.object({
      subjectId: z.string().describe("Subject ID for the session"),
      date: z.string().describe("Session date (YYYY-MM-DD, 'today', 'yesterday')"),
      duration: z.number().describe("Duration in minutes"),
    }),
  }
);

/**
 * Get study statistics
 */
export const getStudyStats = tool(
  async ({ subjectId }) => {
    const sessions = useStudyStore.getState().sessions;
    const tasks = useStudyStore.getState().tasks;
    const modules = useStudyStore.getState().modules;
    const subjects = useStudyStore.getState().subjects;

    let filteredSessions = sessions;
    let filteredTasks = tasks;
    let filteredModules = modules;

    if (subjectId) {
      filteredSessions = sessions.filter(s => s.subjectId === subjectId);
      filteredTasks = tasks.filter(t => t.subjectId === subjectId);
      filteredModules = modules.filter(m => m.subjectId === subjectId);
    }

    // Calculate total study hours
    const totalMinutes = filteredSessions.reduce((sum, s) => sum + s.duration, 0);
    const totalHours = (totalMinutes / 60).toFixed(2);

    // Task statistics
    const completedTasks = filteredTasks.filter(t => t.completed).length;
    const totalTasks = filteredTasks.length;

    // Module/topic progress
    let totalTopics = 0;
    let completedTopics = 0;
    filteredModules.forEach(m => {
      totalTopics += m.topics.length;
      completedTopics += m.topics.filter(t => t.completed).length;
    });

    const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const stats = {
      totalStudyHours: totalHours,
      totalSessions: filteredSessions.length,
      tasksCompleted: completedTasks,
      totalTasks,
      topicsCompleted: completedTopics,
      totalTopics,
      overallProgress: `${overallProgress}%`,
    };

    if (subjectId) {
      const subject = subjects.find(s => s.id === subjectId);
      stats.subjectName = subject?.name || 'Unknown';
    }

    return JSON.stringify(stats, null, 2);
  },
  {
    name: "getStudyStats",
    description: "Calculate study statistics (optionally for a specific subject)",
    schema: z.object({
      subjectId: z.string().optional().describe("Optional subject ID to get stats for"),
    }),
  }
);

// ============================================
// Syllabus Parsing Tool
// ============================================

/**
 * Parse pasted syllabus text into structured JSON
 */
export const parseSyllabus = tool(
  async ({ syllabusText }) => {
    const lines = syllabusText.split('\n').filter(l => l.length > 0);
    
    let subjects = [];
    let currentSubject = null;
    let currentModule = null;
    let colorIndex = 0;

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip empty trimmed lines
      if (trimmedLine.length === 0) continue;
      
      // Detect subjects: # Subject or Subject: or ALL CAPS LINE
      if (trimmedLine.startsWith('# ') || trimmedLine.startsWith('Subject:') || (trimmedLine === trimmedLine.toUpperCase() && trimmedLine.length > 3 && !trimmedLine.startsWith('-') && !trimmedLine.startsWith('*') && !/^\d+\./.test(trimmedLine))) {
        const subjectName = trimmedLine.replace(/^#\s*/, '').replace(/^Subject:\s*/i, '').trim();
        currentSubject = {
          name: subjectName,
          color: SUBJECT_COLORS[colorIndex % SUBJECT_COLORS.length],
          modules: [],
        };
        subjects.push(currentSubject);
        colorIndex++;
        currentModule = null;
      }
      // Detect modules: ## Module or Module: or indented lines (2+ spaces)
      else if (trimmedLine.startsWith('## ') || trimmedLine.startsWith('Module:') || (/^\s{2,}/.test(line) && !trimmedLine.startsWith('-') && !trimmedLine.startsWith('*') && !/^\d+\./.test(trimmedLine))) {
        if (currentSubject) {
          const moduleName = trimmedLine.replace(/^##\s*/, '').replace(/^Module:\s*/i, '').trim();
          currentModule = {
            name: moduleName,
            topics: [],
          };
          currentSubject.modules.push(currentModule);
        }
      }
      // Detect topics: - Topic or * Topic or 1. Topic
      else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*') || /^\d+\./.test(trimmedLine)) {
        const topicName = trimmedLine.replace(/^[-*]\s*/, '').replace(/^\d+\.\s*/, '').trim();
        if (currentModule) {
          currentModule.topics.push(topicName);
        } else if (currentSubject && currentSubject.modules.length === 0) {
          // If no module exists, create a default module
          currentModule = {
            name: `${currentSubject.name} Topics`,
            topics: [topicName],
          };
          currentSubject.modules.push(currentModule);
        }
      }
    }

    // Return parsed structure as JSON (don't mutate store)
    return JSON.stringify({ subjects }, null, 2);
  },
  {
    name: "parseSyllabus",
    description: "Parse pasted syllabus text into structured JSON (subjects with modules and topics). Returns JSON structure without creating entries in store.",
    schema: z.object({
      syllabusText: z.string().describe("Pasted syllabus text with subjects, modules, and topics"),
    }),
  }
);

// ============================================
// Explanation Tool
// ============================================

/**
 * Explain a topic from the study tracker
 */
export const explainTopic = tool(
  async ({ subject, module, topic }) => {
    const subjects = useStudyStore.getState().subjects;
    const modules = useStudyStore.getState().modules;

    // Find subject
    const foundSubject = subjects.find(s => 
      s.name.toLowerCase().includes(subject.toLowerCase())
    );

    if (!foundSubject) {
      return `Subject "${subject}" not found in study tracker. Please check the subject name or create it first.`;
    }

    // Find module if specified
    let foundModule = null;
    if (module) {
      foundModule = modules.find(m => 
        m.subjectId === foundSubject.id && 
        m.name.toLowerCase().includes(module.toLowerCase())
      );

      if (!foundModule) {
        return `Module "${module}" not found in subject "${foundSubject.name}". Available modules: ${
          modules.filter(m => m.subjectId === foundSubject.id).map(m => m.name).join(', ') || 'None'
        }`;
      }
    }

    // Find topic
    if (foundModule) {
      const foundTopic = foundModule.topics.find(t => 
        t.name.toLowerCase().includes(topic.toLowerCase())
      );

      if (foundTopic) {
        return JSON.stringify({
          topicName: foundTopic.name,
          moduleName: foundModule.name,
          subjectName: foundSubject.name,
          completed: foundTopic.completed,
          context: `This topic is part of the ${foundModule.name} module in ${foundSubject.name}`,
          instruction: "Please provide a clear, educational explanation of this topic. Include: 1) Core concept definition, 2) Key points to understand (3-5 main ideas), 3) Real-world applications or examples, 4) How it relates to other topics in the curriculum, 5) Study tips or practice suggestions. Use a structured format with headings and bullet points."
        }, null, 2);
      }
    } else {
      // Search across all modules in subject
      for (const mod of modules.filter(m => m.subjectId === foundSubject.id)) {
        const foundTopic = mod.topics.find(t => 
          t.name.toLowerCase().includes(topic.toLowerCase())
        );
        if (foundTopic) {
          return JSON.stringify({
            topicName: foundTopic.name,
            moduleName: mod.name,
            subjectName: foundSubject.name,
            completed: foundTopic.completed,
            context: `This topic is part of the ${mod.name} module in ${foundSubject.name}`,
            instruction: "Please provide a clear, educational explanation of this topic. Include: 1) Core concept definition, 2) Key points to understand (3-5 main ideas), 3) Real-world applications or examples, 4) How it relates to other topics in the curriculum, 5) Study tips or practice suggestions. Use a structured format with headings and bullet points."
          }, null, 2);
        }
      }
    }

    return `Topic "${topic}" not found in subject "${foundSubject.name}". Please check the topic name or create it first.`;
  },
  {
    name: "explainTopic",
    description: "Get detailed explanation and educational context for a specific topic from the user's study tracker curriculum. Returns structured information that enables comprehensive topic explanations.",
    schema: z.object({
      subject: z.string().describe("Subject name (e.g., 'Math III', 'Physics')"),
      module: z.string().optional().describe("Module/chapter name (optional, will search all modules if not provided)"),
      topic: z.string().describe("Topic name to explain (e.g., 'Laplace transforms', 'Newton's laws')"),
    }),
  }
);

// ============================================
// Event Management Tools
// ============================================

/**
 * Create a calendar event
 */
export const createEvent = tool(
  async ({ title, date, type, description }) => {
    const id = crypto.randomUUID();
    const parsedDate = parseFlexibleDate(date);

    useStudyStore.getState().addEvent({
      id,
      title,
      date: parsedDate,
      type,
      description: description || '',
    });

    return `Event "${title}" (${type}) created for ${parsedDate}`;
  },
  {
    name: "createEvent",
    description: "Create a calendar event (exam, holiday, or note)",
    schema: z.object({
      title: z.string().describe("Event title"),
      date: z.string().describe("Event date (YYYY-MM-DD, 'today', 'next friday')"),
      type: z.enum(['exam', 'holiday', 'note']).describe("Type of event"),
      description: z.string().optional().describe("Optional description"),
    }),
  }
);

/**
 * List calendar events
 */
export const listEvents = tool(
  async ({ date }) => {
    const events = useStudyStore.getState().events;
    
    let filteredEvents = events;
    if (date) {
      const parsedDate = parseFlexibleDate(date);
      filteredEvents = events.filter(e => e.date === parsedDate);
    }
    
    // Sort by date
    filteredEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

    return JSON.stringify(filteredEvents, null, 2);
  },
  {
    name: "listEvents",
    description: "List calendar events (optionally filtered by date)",
    schema: z.object({
      date: z.string().optional().describe("Optional date to filter by"),
    }),
  }
);

/**
 * Delete a calendar event
 */
export const deleteEvent = tool(
  async ({ eventId }) => {
    const events = useStudyStore.getState().events;
    const event = events.find(e => e.id === eventId);
    
    if (!event) {
      return `Event with ID ${eventId} not found`;
    }

    useStudyStore.getState().deleteEvent(eventId);
    return `Event "${event.title}" deleted successfully`;
  },
  {
    name: "deleteEvent",
    description: "Delete a calendar event by ID",
    schema: z.object({
      eventId: z.string().describe("ID of the event to delete"),
    }),
  }
);

// ============================================
// Date and Time Tool
// ============================================

/**
 * Get current date and time
 */
export const getCurrentDateTime = tool(
  async () => {
    const now = new Date();
    return now.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      timeZoneName: 'short',
    });
  },
  {
    name: "getCurrentDateTime",
    description: "Get the current date and time",
    schema: z.object({}),
  }
);

// ============================================
// Export All Tools
// ============================================

// Context-Aware Tools for Enhanced AI Suggestions
// ============================================

/**
 * Tool: getUserState
 * Returns current user state (mood, energy, work mode, custom status)
 */
export const getUserState = tool(
  async () => {
    const state = useStudyStore.getState();
    const userState = state.userState;
    
    // Check if custom status expired
    if (userState.statusExpiresAt && Date.now() > userState.statusExpiresAt) {
      state.clearCustomStatus();
      return {
        ...userState,
        customStatus: null,
        statusExpiresAt: null,
      };
    }
    
    return userState;
  },
  {
    name: "getUserState",
    description: "Get current user state including mood (tired/neutral/focused/energized/stressed), energy level (1-5), focus quality (1-5), work mode (normal/deep-focus/light-review/practice/break), and any custom status set by the user (e.g., 'not in mood today', 'late night work session'). Use this to adapt suggestions to user's current state.",
    schema: z.object({}),
  }
);

/**
 * Tool: getUserPreferences
 * Returns user preferences for AI suggestions
 */
export const getUserPreferences = tool(
  async () => {
    const state = useStudyStore.getState();
    return state.userPreferences;
  },
  {
    name: "getUserPreferences",
    description: "Get user preferences for AI suggestions including: study time windows (morning/afternoon/evening/night), break frequency (frequent/moderate/minimal), suggestion tone (motivational/neutral/direct), priority focus (deadlines/consistency/balanced), difficulty preference (challenging/moderate/easy-first), and notification settings. Use this to personalize suggestions.",
    schema: z.object({}),
  }
);

// Export all tools including new ones
export { searchWeb, generateQuiz, createFlashcards };


/**
 * Tool: setCustomStatus
 * Set custom user status with optional auto-reset time
 */
export const setCustomStatus = tool(
  async ({ status, durationMinutes }) => {
    const state = useStudyStore.getState();
    state.setCustomStatus(status, durationMinutes || null);
    
    return {
      success: true,
      message: `Custom status set: "${status}"${durationMinutes ? ` (will reset in ${durationMinutes} minutes)` : ''}`,
      status,
      expiresAt: durationMinutes ? new Date(Date.now() + durationMinutes * 60 * 1000).toISOString() : null,
    };
  },
  {
    name: "setCustomStatus",
    description: "Set a custom user status that affects suggestion generation (e.g., 'not in mood to study', 'late night work session', 'exam week intensive'). Optionally specify duration in minutes for auto-reset. Use this when user expresses a temporary state or work mode change.",
    schema: z.object({
      status: z.string().describe("The custom status description (e.g., 'not in mood today', 'intensive study mode')"),
      durationMinutes: z.number().optional().describe("Duration in minutes before status auto-resets. Common values: 60 (1 hour), 240 (4 hours), 1440 (1 day)"),
    }),
  }
);

/**
 * Tool: updateUserPreferences
 * Update user preferences for AI behavior
 */
export const updateUserPreferences = tool(
  async (preferences) => {
    const state = useStudyStore.getState();
    state.updateUserPreferences(preferences);
    
    return {
      success: true,
      message: "User preferences updated successfully",
      updatedPreferences: preferences,
    };
  },
  {
    name: "updateUserPreferences",
    description: "Update user preferences for AI suggestion behavior. Can update: studyTimes (boolean flags for morning/afternoon/evening/night), breakFrequency ('frequent'|'moderate'|'minimal'), suggestionTone ('motivational'|'neutral'|'direct'), priorityFocus ('deadlines'|'consistency'|'balanced'), difficultyPreference ('challenging'|'moderate'|'easy-first'), notificationsEnabled (boolean), notificationTypes (object with break/meal/sleep/exam/deadline booleans).",
    schema: z.object({
      studyTimes: z.object({
        morning: z.boolean().optional(),
        afternoon: z.boolean().optional(),
        evening: z.boolean().optional(),
        night: z.boolean().optional(),
      }).optional(),
      breakFrequency: z.enum(['frequent', 'moderate', 'minimal']).optional(),
      suggestionTone: z.enum(['motivational', 'neutral', 'direct']).optional(),
      priorityFocus: z.enum(['deadlines', 'consistency', 'balanced']).optional(),
      difficultyPreference: z.enum(['challenging', 'moderate', 'easy-first']).optional(),
      notificationsEnabled: z.boolean().optional(),
      notificationTypes: z.object({
        breaks: z.boolean().optional(),
        meals: z.boolean().optional(),
        sleep: z.boolean().optional(),
        exams: z.boolean().optional(),
        deadlines: z.boolean().optional(),
      }).optional(),
    }),
  }
);

/**
 * Tool: getTimeContext
 * Returns detailed time context for time-aware suggestions
 */
export const getTimeContext = tool(
  async () => {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' });
    
    let timeOfDay = 'morning';
    let suggestedActivity = 'Start with focused study';
    
    if (hour >= 6 && hour < 12) {
      timeOfDay = 'morning';
      if (hour < 9) {
        suggestedActivity = 'Fresh start - breakfast and planning';
      } else {
        suggestedActivity = 'Peak focus time - tackle challenging topics';
      }
    } else if (hour >= 12 && hour < 14) {
      timeOfDay = 'midday';
      suggestedActivity = 'Lunch break time - recharge and review';
    } else if (hour >= 14 && hour < 18) {
      timeOfDay = 'afternoon';
      suggestedActivity = 'Deep work session or practice problems';
    } else if (hour >= 18 && hour < 22) {
      timeOfDay = 'evening';
      suggestedActivity = 'Review, light study, or practice';
    } else {
      timeOfDay = 'night';
      if (hour >= 22) {
        suggestedActivity = 'Wind down - prepare for sleep';
      } else {
        suggestedActivity = 'Very late - consider resting';
      }
    }
    
    return {
      currentTime: now.toISOString(),
      hour,
      timeOfDay,
      dayOfWeek,
      isWeekend: dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday',
      suggestedActivity,
    };
  },
  {
    name: "getTimeContext",
    description: "Get detailed time context including current time, time of day (morning/midday/afternoon/evening/night), day of week, weekend status, and activity suggestions appropriate for the current time. Use this to generate time-aware suggestions (e.g., breakfast in morning, lunch at midday, sleep at night).",
    schema: z.object({}),
  }
);

/**
 * Tool: getCurrentSuggestions
 * Get current AI-generated suggestions for reference in chat
 */
export const getCurrentSuggestions = tool(
  async () => {
    const sharedContext = useSharedAIContext.getState();
    const aiStore = await import('../store/useAIStore.js').then(m => m.useAIStore);
    const suggestions = aiStore.getState().suggestions;
    
    return {
      suggestions: suggestions.map(s => ({
        ...s,
        id: s.title + '-' + s.type, // Create ID for reference
      })),
      count: suggestions.length,
      lastGenerated: sharedContext.lastSuggestionMetadata.generatedAt 
        ? new Date(sharedContext.lastSuggestionMetadata.generatedAt).toLocaleString()
        : 'Never',
    };
  },
  {
    name: "getCurrentSuggestions",
    description: "Get the current list of AI-generated study suggestions. Use this to reference or explain suggestions when user asks about them (e.g., 'Why am I getting this suggestion?', 'Tell me about my suggestions'). Returns array of suggestions with priority, title, description, reason, and type.",
    schema: z.object({}),
  }
);

/**
 * Tool: refreshSuggestionsNow
 * Trigger immediate suggestion regeneration
 */
export const refreshSuggestionsNow = tool(
  async () => {
    const aiStore = await import('../store/useAIStore.js').then(m => m.useAIStore);
    const { generateSuggestions, getGroqApiKey } = await import('../agent/suggestionAgent.js');
    const { generateRuleBasedSuggestions } = await import('../utils/suggestionEngine.js');
    
    aiStore.getState().setSuggestionLoading(true);
    
    try {
      const groqApiKey = getGroqApiKey();
      let suggestions = [];
      
      if (groqApiKey) {
        suggestions = await generateSuggestions(groqApiKey);
      } else {
        const studyData = useStudyStore.getState();
        const today = new Date().toISOString().split('T')[0];
        suggestions = generateRuleBasedSuggestions(studyData, today);
      }
      
      aiStore.getState().setSuggestions(suggestions);
      return {
        success: true,
        message: `Generated ${suggestions.length} new suggestions`,
        suggestions: suggestions.slice(0, 3).map(s => s.title), // Show first 3 titles
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to generate suggestions: ${error.message}`,
      };
    } finally {
      aiStore.getState().setSuggestionLoading(false);
    }
  },
  {
    name: "refreshSuggestionsNow",
    description: "Manually trigger immediate regeneration of study suggestions. Use this when user explicitly asks to 'refresh suggestions', 'generate new suggestions', or 'update recommendations'. Returns success status and preview of new suggestions.",
    schema: z.object({}),
  }
);

/**
 * Array of all available LangChain tools for the study tracker agent
 * 
 * Tools included:
 * - Subject management: createSubject, listSubjects, deleteSubject
 * - Module management: createModule, listModules
 * - Task management: createTask, listTasks
 * - Session management: createSession, getStudyStats
 * - Context-aware: getUserState, getUserPreferences, setCustomStatus, updateUserPreferences, getTimeContext
 * - Suggestion tools: getCurrentSuggestions, refreshSuggestionsNow (chat agent only)
 * - Utilities: parseSyllabus, explainTopic, getCurrentDateTime
 * - Events: createEvent, listEvents, deleteEvent
 */
export const tools = [
  createSubject,
  listSubjects,
  deleteSubject,
  createModule,
  listModules,
  createTask,
  listTasks,
  createSession,
  getStudyStats,
  parseSyllabus,
  explainTopic,
  getCurrentDateTime,
  createEvent,
  listEvents,
  deleteEvent,
  getUserState,
  getUserPreferences,
  setCustomStatus,
  updateUserPreferences,
  getTimeContext,
  getCurrentSuggestions,
  refreshSuggestionsNow,
  searchWeb,
  generateQuiz,
  createFlashcards,
];

