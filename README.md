# 📚 Study Tracker

> **AI-Powered Study Management Platform** - Your intelligent companion for academic success

[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)](https://vitejs.dev)
[![Zustand](https://img.shields.io/badge/Zustand-5.0.9-orange)](https://github.com/pmndrs/zustand)
[![LangChain](https://img.shields.io/badge/LangChain-0.3-green)](https://js.langchain.com)
[![Gemini](https://img.shields.io/badge/Gemini-2.5--flash-blue)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A comprehensive study management platform featuring AI-powered assistance (Google Gemini), Pomodoro timer, Google Calendar sync, and intelligent data management. Built with modern React architecture and production-ready performance optimizations.

```
🎯 Quick Links: [Features](#-features) | [Setup](#-getting-started) | [AI Assistant](#-ai-assistant-setup) | [Architecture](#-architecture)
```

---

## ✨ Features

### 📚 Core Study Management

- **Subjects** - Color-coded organization with descriptions, cascade delete protection
- **Modules** - Break subjects into modules with topic lists, progress tracking (X/Y completed)
- **Tasks** - Priority levels (low/medium/high), due dates, subject/module linking
  - Filters: All / Todo / Completed / Overdue
  - Auto-completion tracking with timestamps
  - Bulk operations and search
- **Dashboard** - Real-time statistics
  - Total study hours from all sessions
  - Task completion metrics
  - Subject-wise progress visualization
  - Upcoming tasks preview (next 3)

### ⏱️ Time Tracking & Productivity

- **Study Sessions** - Manual logging with duration, subject linking, history view
- **Pomodoro Timer** 🍅
  - Configurable cycles: 25min work / 5min break / 15min long break
  - Auto-session logging after each work phase
  - Cycle counter (4 cycles → long break)
  - Sound notifications on phase completion
  - Pause/resume with time accumulation
  - Settings modal for customization

### 📅 Calendar & Events

- **Calendar Views** - Month and week navigation with today highlight
- **Events** - Three types with color coding:
  - 🔴 **Exams** - Red highlighting
  - 🟢 **Holidays** - Green highlighting  
  - 🔵 **Notes** - Blue highlighting
- **Task Integration** - Tasks appear on calendar by due date
- **Overdue Tracking** - Visual indicators for past-due tasks

### 🤖 AI Assistant (Gemini 2.5-flash)

- **Natural Language Interface** - Chat-based study management
- **Tool Calling System** - 15+ tools for CRUD operations:
  - `createSubject`, `listSubjects`, `deleteSubject`
  - `createModule`, `listModules`
  - `createTask`, `listTasks`
  - `createSession`, `getStudyStats`
  - `parseSyllabus` - Paste syllabus text → auto-create subjects/modules/topics
  - `explainTopic` - AI-generated educational content
  - `createEvent`, `listEvents`, `deleteEvent`
  - `getCurrentDateTime` - Date/time context
- **Thread Management**
  - Multiple conversations with editable names
  - 8 color themes per thread
  - Persistent history in localStorage
- **Markdown Rendering**
  - Syntax highlighting (react-syntax-highlighter)
  - Mermaid diagram support
  - Sanitized HTML output
- **Performance Optimized**
  - Batched chunk rendering (10 chunks/render)
  - Throttled updates (50ms debounce)
  - RAF-based smooth auto-scrolling

### 💾 Data Management

- **LocalStorage Persistence** - Auto-save all data (subjects/modules/tasks/sessions/events/chat threads)
- **Export Options**
  - **JSON** - Full backup with all state (study data + Pomodoro settings + sync metadata)
  - **CSV** - Three files (subjects.csv, modules.csv, tasks.csv)
- **Import with Validation** - JSON restore with array validation, confirmation dialog
- **Google Calendar Sync** 🔄
  - **OAuth2 Authentication** - Secure browser-based flow
  - **Bidirectional Sync**
    - **Push** - Export events and tasks to Google Calendar
    - **Fetch** - Import Google Calendar events back to app
  - **Conflict Resolution** - Timestamp comparison, update if Google version newer
  - **Duplicate Prevention** - Uses `extendedProperties` metadata
  - **Deletion Tracking** - Detects cancelled events, removes from local store
  - **Calendar Selection** - Choose which calendar to sync with

### ⚡ Performance & UX

- **Optimized Streaming** - Multi-level batching (LLM → component → store)
- **Auto-scroll** - RAF-based smooth scrolling during AI responses with user override
- **Modern UI** - Tailwind CSS with gradients, animations, responsive design
- **Empty States** - Helpful messages and CTAs when no data exists
- **Loading States** - Skeleton screens and spinners
- **Error Handling** - User-friendly messages with retry options

---

## 🏗️ Architecture

### State Management Flow

```mermaid
graph TD
    A[LocalStorage] -->|persist| B[Zustand Stores]
    B --> C[useStudyStore<br/>Subjects/Modules/Tasks<br/>Sessions/Events/Pomodoro]
    B --> D[useAIStore<br/>Threads/Messages/API Key]
    C --> E[React Components]
    D --> E
    E -->|User Actions| F[Store Actions]
    F -->|Update| B
    B -->|Auto-save| A
    
    G[AI Agent] -->|Tool Calls| C
    E -->|Chat Input| G
    G -->|Streaming Response| D
    
    H[Google Calendar API] -->|Sync| C
    C -->|Push Events/Tasks| H
```

### AI Agent Flow (Manual ReAct Loop)

```mermaid
sequenceDiagram
    participant User
    participant Chat
    participant Agent
    participant LLM as Gemini 2.5-flash
    participant Tools
    participant Store as useStudyStore
    
    User->>Chat: Send message
    Chat->>Agent: streamAgent(messages, apiKey)
    Agent->>LLM: stream(messages + system prompt)
    
    loop Token Streaming
        LLM-->>Agent: Token chunks
        Agent-->>Chat: Batched chunks (10/render)
        Chat-->>User: Display with typing effect
    end
    
    alt Tool Calls Detected
        LLM->>Agent: tool_calls[]
        Agent->>Chat: "⚙️Executing: toolName..."
        loop Each Tool
            Agent->>Tools: invoke(toolName, args)
            Tools->>Store: CRUD operation
            Store-->>Tools: Result
            Tools-->>Agent: Tool result
        end
        Agent->>LLM: Continue with tool results
        LLM-->>Agent: Final response
        Agent-->>Chat: Stream final response
    end
    
    Chat->>Store: Save to thread
```

### Data Models

```typescript
// Core Study Entities
interface Subject {
  id: string;
  name: string;
  color: string; // hex color
  description: string;
  createdAt: string; // ISO timestamp
}

interface Module {
  id: string;
  subjectId: string;
  name: string;
  topics: Topic[];
  progress: number; // calculated percentage
}

interface Topic {
  id: string;
  name: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  subjectId?: string;
  moduleId?: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  completedAt?: string; // ISO timestamp
  updatedAt?: string; // for sync conflict resolution
}

interface StudySession {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  duration: number; // minutes
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: 'exam' | 'holiday' | 'note';
  description?: string;
  color?: string;
  updatedAt?: string; // for sync
}

// AI Chat
interface Thread {
  id: string;
  title: string;
  color: string; // one of 8 predefined colors
  createdAt: string;
  lastMessageAt: string;
  messageCount: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  threadId: string;
}

// Pomodoro
interface ActiveSession {
  id: string;
  subjectId: string;
  startTime: number; // timestamp
  accumulatedTime: number; // ms
  status: 'running' | 'paused';
  lastPausedAt?: number;
  isPomodoro?: boolean;
  pomodoroPhase?: 'work' | 'break' | 'longBreak';
  pomodoroCycle?: number;
}

// Google Calendar Sync
interface SyncState {
  googleCalendarConnected: boolean;
  selectedCalendarId: string;
  availableCalendars: GoogleCalendar[];
  lastSyncTime: string | null;
  syncedItemIds: string[]; // for deletion tracking
}
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** - Check with `node -v`
- **npm or yarn** - Package manager
- **Google Gemini API Key** - Free tier: 15 RPM, 1M tokens/min ([Get Key](https://aistudio.google.com/app/apikey))
- **Google Cloud Project** - Optional, for Calendar sync ([Console](https://console.cloud.google.com))

### Installation

```bash
# 1. Clone repository
git clone https://github.com/yourusername/study-tracker.git
cd study-tracker

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Add your API keys to .env (see sections below)
# Required: VITE_GEMINI_API_KEY
# Optional: VITE_GOOGLE_CLIENT_ID

# 5. Start development server
npm run dev

# 6. Open browser
# Navigate to http://localhost:5173
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Required for AI Assistant
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Optional for Google Calendar Sync
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

---

## 🤖 AI Assistant Setup

### Get Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key (starts with `AIza...`)
5. Add to `.env`: 
   ```env
   VITE_GEMINI_API_KEY=AIzaSy...your_key_here
   ```
6. Restart dev server: `npm run dev`

### First-Time Usage

1. Navigate to **Chat** page (sidebar: "AI Assistant" or `/chat`)
2. If no API key detected, a modal appears
3. Paste your API key → Click **"Save"**
4. Key persists in localStorage (⚠️ Use backend storage in production)
5. Start chatting!

### AI Capabilities & Examples

#### 📚 Create Study Entities

```
User: Create a subject called "Data Structures" with color #4F46E5 and description "Core CS algorithms"

AI: ⚙️ Executing: createSubject...
✅ Created subject "Data Structures" successfully! The subject has been added with the indigo color and description.
```

```
User: Add a module "Binary Trees" to Data Structures with topics: traversal, insertion, deletion, balancing

AI: ⚙️ Executing: createModule...
✅ Added module "Binary Trees" with 4 topics to Data Structures!
```

#### 📝 Parse Syllabus (Bulk Import)

```
User: Parse this syllabus:
Math 101
- Chapter 1: Limits and Continuity
- Chapter 2: Derivatives
Physics 201
- Unit 1: Mechanics
- Unit 2: Thermodynamics

AI: ⚙️ Executing: parseSyllabus...
✅ Parsed syllabus successfully!
Created:
- Math 101 with 2 modules
- Physics 201 with 2 modules
Total: 2 subjects, 4 modules, 4 topics
```

#### ✅ Task Management

```
User: Add task "Complete assignment 3" for Data Structures due tomorrow with high priority

AI: ⚙️ Executing: createTask...
✅ Created high-priority task "Complete assignment 3" due 2026-01-03 linked to Data Structures
```

```
User: Show all my high priority tasks

AI: ⚙️ Executing: listTasks...
You have 3 high-priority tasks:
1. Complete assignment 3 (Data Structures) - Due: 2026-01-03 ⚠️ OVERDUE
2. Study for midterm (Physics 201) - Due: 2026-01-05
3. Lab report submission (Chemistry) - Due: 2026-01-08
```

#### ⏱️ Study Sessions & Stats

```
User: Log a 2 hour study session for Data Structures today

AI: ⚙️ Executing: createSession...
✅ Logged 2-hour study session for Data Structures on 2026-01-02
```

```
User: Show my study statistics

AI: ⚙️ Executing: getStudyStats...

📊 Your Study Statistics:
- **Total Study Time**: 18.5 hours
- **Total Subjects**: 5
- **Total Modules**: 12
- **Total Tasks**: 24 (8 completed, 16 pending)
- **Completion Rate**: 33%

Top 3 Subjects by Time:
1. Data Structures - 6.5 hours
2. Physics 201 - 5 hours
3. Math 101 - 4 hours

Keep up the great work! 🎯
```

#### 💡 Topic Explanations

```
User: Explain binary search trees from Data Structures

AI: ⚙️ Executing: explainTopic...

# Binary Search Trees (BST)

## Overview
A Binary Search Tree is a node-based data structure where each node has at most two children (left and right). The key property: left subtree contains values less than the node, right subtree contains greater values.

## Key Operations
- **Search**: O(log n) average, O(n) worst case
- **Insertion**: O(log n) average
- **Deletion**: O(log n) average

## Example
       8
      / \
     3   10
    / \    \
   1   6   14

## Use Cases
- Dictionary implementations
- Database indexing
- File system organization

Would you like me to explain any specific operation in detail?
```

#### 📅 Calendar Events

```
User: Add an exam "Data Structures Midterm" on January 15th 2026

AI: ⚙️ Executing: createEvent...
✅ Created exam event "Data Structures Midterm" on 2026-01-15
```

```
User: What events do I have this month?

AI: ⚙️ Executing: listEvents...

📅 Events in January 2026:
- 🔴 **Data Structures Midterm** - Jan 15 (Exam)
- 🔴 **Physics Final** - Jan 28 (Exam)
- 🟢 **Winter Break** - Jan 1-3 (Holiday)
- 🔵 **Office Hours** - Jan 10 (Note)
```

#### 🕐 Context Awareness

```
User: What's the date today?

AI: ⚙️ Executing: getCurrentDateTime...
Today is Thursday, January 2, 2026 at 3:45 PM.
```

### Thread Management

- **Create New Thread**: Click "+" button in sidebar
- **Switch Threads**: Click thread from list
- **Edit Thread Name**: Double-click thread title
- **Change Thread Color**: Click color picker next to thread name
- **Delete Thread**: Hover over thread → Click trash icon

---

## 📆 Google Calendar Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project"** → **"New Project"**
3. Name: "Study Tracker" → Click **"Create"**

### 2. Enable Calendar API

1. Navigate to **"APIs & Services"** → **"Library"**
2. Search: **"Google Calendar API"**
3. Click on it → Press **"Enable"**

### 3. Create OAuth 2.0 Credentials

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. Configure OAuth consent screen (if prompted):
   - User type: **"External"**
   - App name: **"Study Tracker"**
   - User support email: your email
   - Developer email: your email
   - Scopes: Add `../auth/calendar`
   - Test users: Add your email
   - Save and continue
4. Create OAuth Client ID:
   - Application type: **"Web application"**
   - Name: **"Study Tracker Web Client"**
   - Authorized JavaScript origins:
     - `http://localhost:5173` (development)
     - Your production domain (when deploying)
   - No redirect URIs needed
5. Click **"Create"**
6. **Copy the Client ID** (format: `xxxxx.apps.googleusercontent.com`)

### 4. Configure Environment

1. Open `.env` file
2. Add Client ID:
   ```env
   VITE_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
   ```
3. Restart server: `npm run dev`

### Using Google Calendar Sync

#### Connect to Google

1. Dashboard → **"Export/Import"** button
2. Scroll to **"Google Calendar Sync"** section
3. Click **"Connect to Google Calendar"**
4. Sign in → Grant calendar permissions
5. ✅ Status shows **"Connected to Google Calendar"**

#### Choose Calendar

- Dropdown appears showing all your calendars
- Select which calendar to sync with
- Changes apply immediately

#### Sync Operations

**Push to Google Calendar:**
- Exports local events and tasks to Google
- Events: All-day with colors (exam=red, holiday=green, note=blue)
- Tasks: All-day with 📝 prefix and priority colors
- Duplicate prevention: uses `studyTrackerEventId` metadata

**Fetch from Google Calendar:**
- Imports events previously synced from Study Tracker
- Updates local items if Google version is newer (timestamp comparison)
- Deletes local items if removed from Google
- Shows sync summary: "X imported, Y updated, Z deleted"

#### Data Mapping Table

| Study Tracker | Google Calendar |
|---------------|-----------------|
| Event (Exam) | All-day event, Red color (11) |
| Event (Holiday) | All-day event, Green color (10) |
| Event (Note) | All-day event, Blue color (1) |
| Task (High priority) | All-day event, Red (11), 📝 prefix |
| Task (Medium priority) | All-day event, Orange (5), 📝 prefix |
| Task (Low priority) | All-day event, Blue (1), 📝 prefix |

### Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| **"Popup blocked"** | Browser blocked OAuth popup | Allow popups for localhost:5173, retry |
| **"Invalid Client ID"** | Wrong/missing Client ID | Check `.env` has full ID with `.apps.googleusercontent.com` |
| **"Access denied"** | User denied permissions | Reconnect and grant calendar access |
| **"Rate limit exceeded"** | Too many API calls (10K/day limit) | Wait a few minutes, reduce sync frequency |
| **"Events not syncing"** | Outside date range | Sync range: last 30 days to 90 days future |

### Privacy & Security

- 🔒 **OAuth tokens** managed by gapi library (not stored by app)
- 📝 **Permissions**: Only `calendar` scope (read/write events)
- 👤 **Data access**: Your calendar data stays with your Google account
- 🔌 **Disconnect**: From app UI or [Google Account Settings](https://myaccount.google.com/permissions)

---

## 🍅 Pomodoro Timer

### Features

- **Work Phase**: 25 minutes (configurable)
- **Short Break**: 5 minutes (configurable)
- **Long Break**: 15 minutes after 4 cycles (configurable)
- **Auto-Session Logging**: Completed work phases saved as study sessions
- **Sound Notifications**: Beep on phase completion (800Hz sine wave)
- **Visual Progress**: Circular progress ring with percentage

### Usage

1. Navigate to **Sessions** page
2. Toggle **"Pomodoro Mode"** ON
3. Select subject for session
4. Click **"Start Session"**
5. Timer runs through phases:
   - Work → Break → Work → Break → Work → Break → Work → **Long Break** (repeat)
6. Pause/Resume anytime
7. End session manually to save progress

### Settings

- Click **⚙️ Settings** icon in Pomodoro section
- Adjust durations (1-60 minutes)
- Set cycles before long break (2-10)
- Changes apply immediately

---

## 💾 Data Management

### Export

**JSON Export:**
- Full backup including:
  - Subjects, modules, tasks
  - Study sessions, calendar events
  - Pomodoro settings
  - Google Calendar sync metadata
  - Active session state (if running)
- Filename: `study-tracker-data-YYYY-MM-DDTHH-MM-SS.json`

**CSV Export:**
- Three files:
  - `subjects-YYYY-MM-DDTHH-MM-SS.csv`
  - `modules-YYYY-MM-DDTHH-MM-SS.csv`
  - `tasks-YYYY-MM-DDTHH-MM-SS.csv`
- Readable in Excel/Google Sheets
- Good for data analysis

### Import

1. Click **"Import from JSON File"**
2. Select `.json` file exported earlier
3. Confirmation dialog: **"This will replace all your current data"**
4. Click **"Continue"**
5. Validation checks:
   - Required arrays exist (subjects/modules/tasks)
   - Proper JSON format
6. Success → Data restored
7. Failure → Error message with details

⚠️ **Note**: `googleCalendarConnected` is NOT restored for security. You must reconnect manually.

### LocalStorage Persistence

- Auto-saves every change to `localStorage`
- Two stores:
  - `study-tracker-storage`: Study data, Pomodoro, sync state
  - `ai-chat-storage`: Threads, messages, API key
- Clear data: Browser DevTools → Application → Local Storage → Clear

---

## 📁 Project Structure

```
study-tracker/
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   │   ├── ExportImportModal.jsx    # Export/Import + Google Calendar Sync
│   │   │   ├── GoogleCalendarSync.jsx   # OAuth + sync UI
│   │   │   └── SessionTracker.jsx       # Recent sessions display
│   │   ├── Layout/
│   │   │   ├── Header.jsx               # Top bar with clock
│   │   │   ├── Sidebar.jsx              # Navigation menu
│   │   │   └── Layout.jsx               # Page wrapper
│   │   ├── Modules/
│   │   │   ├── ModuleCard.jsx           # Module display with topics
│   │   │   └── ModuleForm.jsx           # Create/edit module
│   │   ├── Subjects/
│   │   │   ├── SubjectCard.jsx          # Subject card with stats
│   │   │   └── SubjectForm.jsx          # Create/edit subject
│   │   └── Tasks/
│   │       ├── TaskCard.jsx             # Task item with actions
│   │       └── TaskForm.jsx             # Create/edit task
│   │
│   ├── config/
│   │   ├── streaming.js                 # AI streaming config (batch size, debounce)
│   │   └── googleCalendar.js            # OAuth config, scopes, discovery docs
│   │
│   ├── hooks/
│   │   ├── useScrollToBottom.js         # RAF-based auto-scroll for chat
│   │   └── useThrottledUpdate.js        # Throttle state updates
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx                # Home page with stats
│   │   ├── Subjects.jsx                 # Subject management
│   │   ├── Modules.jsx                  # Module management
│   │   ├── Tasks.jsx                    # Task management with filters
│   │   ├── Sessions.jsx                 # Sessions + Pomodoro timer
│   │   ├── Calendar.jsx                 # Month/week view
│   │   └── Chat.jsx                     # AI assistant chat
│   │
│   ├── store/
│   │   ├── useStudyStore.js             # Main store (subjects/modules/tasks/sessions/events/pomodoro/sync)
│   │   └── useAIStore.js                # Chat store (threads/messages/apiKey)
│   │
│   ├── utils/
│   │   ├── aiAgent.js                   # Manual ReAct loop with streaming
│   │   ├── tools/                       # LangChain tool definitions (15 tools)
│   │   │   ├── studyTrackerTools.js     # Subject/module/task CRUD
│   │   │   ├── sessionTools.js          # Session logging, stats
│   │   │   ├── syllabusTools.js         # Syllabus parser
│   │   │   ├── topicTools.js            # Topic explanations
│   │   │   ├── calendarTools.js         # Event CRUD
│   │   │   └── dateTimeTools.js         # Date/time context
│   │   ├── csvExport.js                 # CSV generation for subjects/modules/tasks
│   │   ├── downloadHelpers.js           # File download utilities
│   │   └── googleCalendarAuth.js        # OAuth flow helpers
│   │
│   ├── App.jsx                          # Router setup
│   ├── main.jsx                         # React entry point
│   └── index.css                        # Tailwind imports
│
├── .env.example                         # Environment template
├── package.json                         # Dependencies
├── vite.config.js                       # Vite config
├── tailwind.config.js                   # Tailwind config
└── README.md                            # This file
```

---

## 🛠️ Technology Stack

### Core

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.0 | UI framework |
| Vite | 6.0 | Build tool, dev server |
| Zustand | 5.0.9 | State management |
| Tailwind CSS | 3.x | Styling |
| React Router | 7.x | Client-side routing |

### AI & Chat

| Technology | Purpose |
|------------|---------|
| LangChain Core | 1.1.8 - Tool abstraction, schema validation |
| @langchain/google-genai | 2.1.3 - Gemini API client |
| Google Gemini 2.5-flash | LLM with tool calling |
| unified & remark | Markdown parsing (AST) |
| react-markdown | Markdown rendering |
| react-syntax-highlighter | Code syntax highlighting |
| rehype-sanitize | XSS protection |

### Integrations

| Technology | Purpose |
|------------|---------|
| gapi-script | Google API client for OAuth |
| @googleapis/calendar | Google Calendar API types |

### Icons & UI

| Technology | Purpose |
|------------|---------|
| lucide-react | Icon library |
| Native Web Audio API | Pomodoro beep sounds |

---

## 🎨 Configuration

### AI Streaming Config

**File**: `src/config/streaming.js`

```javascript
export const STREAMING_CONFIG = {
  CHUNK_BATCH_SIZE: 10,           // Chunks per render (higher = less renders)
  SCROLL_DEBOUNCE_MS: 50,         // Auto-scroll delay
  SCROLL_THRESHOLD_PX: 150,       // Distance from bottom to trigger auto-scroll
  STATE_THROTTLE_MS: 100,         // Store update throttle
  DEFERRED_MARKDOWN_DELAY_MS: 300 // Wait before full markdown parse
};
```

### Pomodoro Defaults

**File**: `src/store/useStudyStore.js`

```javascript
pomodoroSettings: {
  workDuration: 25 * 60,          // 25 minutes in seconds
  breakDuration: 5 * 60,          // 5 minutes
  longBreakDuration: 15 * 60,     // 15 minutes
  cyclesBeforeLongBreak: 4        // Work cycles before long break
}
```

---

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

Output: `dist/` folder with optimized static files

### Preview Production Build

```bash
npm run preview
```

### Environment Variables for Production

```env
# Required
VITE_GEMINI_API_KEY=your_production_key

# Optional (if using Google Calendar)
VITE_GOOGLE_CLIENT_ID=your_production_client_id.apps.googleusercontent.com
```

⚠️ **Security Notes:**
- API keys in `.env` are exposed to client (Vite bundles them)
- For production: Use backend proxy to hide Gemini API key
- OAuth Client ID is public (safe for client-side OAuth flow)

### Deployment Platforms

| Platform | Guide |
|----------|-------|
| **Vercel** | Connect GitHub repo → Auto-deploy on push |
| **Netlify** | Drag `dist/` folder or connect repo |
| **GitHub Pages** | Use `gh-pages` package, set `base` in `vite.config.js` |
| **Railway** | Connect repo, add env vars |

**Example: Vercel Deployment**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Settings → Environment Variables → Add VITE_GEMINI_API_KEY
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. **"Maximum update depth exceeded" during AI streaming**

**Cause**: Too many rapid state updates

**Solution**: Adjust `STREAMING_CONFIG` in `src/config/streaming.js`:
```javascript
CHUNK_BATCH_SIZE: 20,  // Increase to reduce renders
STATE_THROTTLE_MS: 200 // Increase debounce
```

#### 2. **AI responses stop mid-stream**

**Cause**: Gemini API rate limits (15 RPM free tier)

**Solution**:
- Wait 60 seconds before retry
- Upgrade to paid tier for higher limits
- Check API key validity at [Google AI Studio](https://aistudio.google.com/app/apikey)

#### 3. **LocalStorage quota exceeded**

**Symptoms**: "QuotaExceededError" in console

**Solution**:
- Export data as JSON backup
- Clear browser data (DevTools → Application → Clear Storage)
- Re-import backup
- Limit chat history (delete old threads)

#### 4. **Pomodoro timer not saving sessions**

**Cause**: Subject not selected before starting

**Solution**:
- Must select a subject from dropdown
- Subject is required for session logging
- Check subject exists in store

#### 5. **Google Calendar sync shows "Not connected" after refresh**

**Cause**: OAuth token expired (1-hour lifetime)

**Solution**:
- Click "Connect" again (gapi handles refresh automatically)
- If fails, disconnect → reconnect
- Check Client ID in `.env` is correct

#### 6. **Tasks not showing on calendar**

**Cause**: Invalid date format or date outside range

**Solution**:
- Ensure task due date is in `YYYY-MM-DD` format
- Check task is not marked as completed
- Navigate to correct month in calendar

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

### Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/manashr7488/study-tracker.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Install dependencies: `npm install`
5. Create `.env` with your API keys
6. Make your changes
7. Test thoroughly
8. Commit: `git commit -m "feat: your feature description"`
9. Push: `git push origin feature/your-feature-name`
10. Open a Pull Request

### Code Style

- **React**: Functional components with hooks
- **State Management**: Use Zustand stores, avoid prop drilling
- **Styling**: Tailwind utility classes, no inline styles
- **Naming**: 
  - Components: PascalCase (`TaskCard.jsx`)
  - Functions: camelCase (`createTask`)
  - Constants: UPPER_SNAKE_CASE (`STREAMING_CONFIG`)
- **File Structure**: Group by feature (Dashboard/, Tasks/, etc.)

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation only
- `style:` Formatting, missing semicolons
- `refactor:` Code restructuring
- `perf:` Performance improvement
- `test:` Adding tests
- `chore:` Maintenance tasks

### Testing

- Manually test all affected features
- Check console for errors
- Verify localStorage persistence
- Test on different browsers (Chrome, Firefox, Safari)

---

## 📜 License

MIT License - see [LICENSE](LICENSE) file for details

---

## 🙏 Acknowledgments

- **Google Gemini** - AI model powering the assistant
- **LangChain** - Tool abstraction framework
- **Zustand** - Elegant state management
- **Tailwind CSS** - Utility-first styling
- **Lucide** - Beautiful icon library
- **React Team** - Amazing UI framework

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/manashr7488/study-tracker/issues)
- **Discussions**: [GitHub Discussions](https://github.com/manashr7488/study-tracker/discussions)
- **Email**: mahanandmanash91@gmail.com

---

<div align="center">

**Made with ❤️ for students everywhere**

⭐ Star this repo if you find it helpful!

</div>
