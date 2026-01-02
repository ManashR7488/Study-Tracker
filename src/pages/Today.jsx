import React, { useState, useEffect } from "react";
import { useStudyStore } from "../store/useStudyStore";
import { useAIStore } from "../store/useAIStore";
import { generateSuggestions, getSuggestionConfig } from "../agent/suggestionAgent";
import { generateRuleBasedSuggestions } from "../utils/suggestionEngine";
import QuickMoodPicker  from "../components/Dashboard/QuickMoodPicker";
import {
  Sun,
  Moon,
  CloudSun,
  Calendar,
  CheckSquare,
  Clock,
  Target,
  GraduationCap,
  ArrowRight,
  Play,
  Plus,
  MoreHorizontal,
  AlertCircle,
  Sparkles,
  Flame,
  RotateCcw,
  StickyNote,
  Edit2,
  Trash2,
  X,
  Coffee,
  Droplet,
  BookOpen,
  TrendingUp,
  AlertTriangle,
  CalendarDays,
  Brain,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Today = () => {
  const navigate = useNavigate();
  const {
    tasks,
    sessions,
    events,
    subjects,
    addEvent,
    deleteEvent,
    updateEvent,
    startSession,
  } = useStudyStore();
  const suggestions = useAIStore((state) => state.suggestions);
  const isSuggestionLoading = useAIStore((state) => state.isSuggestionLoading);
  const dismissSuggestion = useAIStore((state) => state.dismissSuggestion);
  const setSuggestions = useAIStore((state) => state.setSuggestions);
  const setSuggestionLoading = useAIStore((state) => state.setSuggestionLoading);

  const [greeting, setGreeting] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingNote, setEditingNote] = useState(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now);
      const hour = now.getHours();
      if (hour < 12) setGreeting("Good Morning");
      else if (hour < 18) setGreeting("Good Afternoon");
      else setGreeting("Good Evening");
    };
    updateTime();
    const timer = setInterval(updateTime, 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  // Filter for Today
  const todayStr = `${currentTime.getFullYear()}-${String(
    currentTime.getMonth() + 1
  ).padStart(2, "0")}-${String(currentTime.getDate()).padStart(2, "0")}`;

  const todayTasks = tasks.filter((t) => t.dueDate.startsWith(todayStr));
  const todayEvents = events.filter((e) => e.date === todayStr);
  const todaySessions = sessions.filter((s) => s.date === todayStr);

  const pendingTasks = todayTasks.filter((t) => !t.completed);
  const completedTasks = todayTasks.filter((t) => t.completed);

  const highPriorityTask =
    pendingTasks.find((t) => t.priority === "high") || pendingTasks[0];

  const totalStudyMinutes = todaySessions.reduce(
    (acc, s) => acc + s.duration,
    0
  );
  const studyHours = Math.floor(totalStudyMinutes / 60);
  const studyMins = totalStudyMinutes % 60;

  const handleSaveNote = ({ title, description, type }) => {
    if (editingNote) {
      updateEvent(editingNote.id, {
        title,
        description,
        type: type || "note",
      });
    } else {
      addEvent({
        id: crypto.randomUUID(),
        title,
        description,
        type: type || "note",
        date: todayStr,
        color: "bg-yellow-200",
      });
    }
    setIsAddingNote(false);
    setEditingNote(null);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setIsAddingNote(true);
    setActiveMenuId(null);
  };

  const handleDeleteNote = (id) => {
    deleteEvent(id);
    setActiveMenuId(null);
  };

  // Handle suggestion click actions
  const handleSuggestionClick = (suggestion) => {
    if (!suggestion.action) return;

    switch (suggestion.action.type) {
      case "navigate":
        navigate(`/${suggestion.action.payload.page}`);
        break;
      case "startSession":
        const subjectId = suggestion.action.payload.subjectId;
        if (subjectId) {
          startSession(subjectId);
          navigate("/today");
        }
        break;
      case "markComplete":
        // Handle task completion
        break;
      default:
        // For suggestions without actions, navigate to relevant page
        if (suggestion.type === "overdue" || suggestion.type === "exam") {
          navigate("/tasks");
        } else if (
          suggestion.type === "neglected" ||
          suggestion.type === "progress"
        ) {
          navigate("/subjects");
        }
    }
  };

  // Refresh suggestions manually
  const refreshSuggestions = async () => {
    console.log('🔄 Manually refreshing suggestions...');
    setSuggestionLoading(true);

    try {
      // Try AI-powered suggestions first
      const { apiKey, provider } = getSuggestionConfig();

      console.log(apiKey, provider)
      
      if (apiKey || provider === 'gemini') {
        console.log(`✨ Using ${provider === 'gemini' ? 'Gemini' : 'Groq'} for suggestions`);
        const aiSuggestions = await generateSuggestions(apiKey, provider);
        setSuggestions(aiSuggestions);
      } else {
        console.log('📋 No API key configured, using rule-based suggestions');
        // Fallback to rule-based suggestions
        const studyData = useStudyStore.getState();
        const today = new Date().toISOString().split('T')[0];
        const ruleSuggestions = generateRuleBasedSuggestions(studyData, today);
        setSuggestions(ruleSuggestions);
      }
    } catch (error) {
      console.error('❌ Suggestion refresh failed:', error.message);
      
      // Fallback to rule-based suggestions on error
      try {
        const studyData = useStudyStore.getState();
        const today = new Date().toISOString().split('T')[0];
        const ruleSuggestions = generateRuleBasedSuggestions(studyData, today);
        setSuggestions(ruleSuggestions);
      } catch (fallbackError) {
        console.error('❌ Fallback suggestions also failed:', fallbackError);
        setSuggestions([]);
      }
    } finally {
      setSuggestionLoading(false);
    }
  };

  // Format date
  const dateOptions = { weekday: "long", month: "long", day: "numeric" };
  const formattedDate = currentTime.toLocaleDateString(undefined, dateOptions);

  return (
    <div
      className="p-8 max-w-7xl mx-auto min-h-screen perspective-1000 animate-in fade-in duration-500"
      onClick={() => setActiveMenuId(null)}
    >
      <div
        className={`relative transition-all duration-700 transform-style-3d ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* FRONT FACE: Dashboard */}
        <div
          className={`backface-hidden transition-all duration-700 ${
            isFlipped ? "pointer-events-none" : ""
          }`}
        >
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-2xl shadow-indigo-200/50 text-white p-10 group">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl animate-pulse" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-10 -mb-10 blur-2xl" />

              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2 opacity-90">
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> {formattedDate}
                    </span>
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                      <Clock className="w-4 h-4" />{" "}
                      {currentTime.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <h1 className="text-5xl font-bold mb-2 tracking-tight">
                    {greeting},{" "}
                    <span className="text-indigo-100">Scholar!</span>
                  </h1>
                  <p className="text-lg text-indigo-50 max-w-lg leading-relaxed">
                    You have{" "}
                    <span className="font-bold text-white">
                      {pendingTasks.length} tasks
                    </span>{" "}
                    and{" "}
                    <span className="font-bold text-white">
                      {todayEvents.length} events
                    </span>{" "}
                    today. Let's make this day productive.
                  </p>
                </div>

                <div className="hidden md:flex flex-col items-end gap-2">
                  <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl flex items-center gap-4 hover:bg-white/30 transition-all cursor-pointer group/stat">
                    <div className="p-3 bg-white/20 rounded-xl">
                      <Flame className="w-6 h-6 text-orange-300" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium opacity-80 uppercase tracking-wider">
                        Daily Streak
                      </p>
                      <p className="text-2xl font-bold">12 Days</p>
                    </div>
                  </div>

                  {/* Flip Trigger */}
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="bg-white/20 backdrop-blur-md p-4 rounded-2xl flex items-center gap-3 hover:bg-white/30 hover:scale-105 active:scale-95 transition-all w-full justify-center group/flip"
                  >
                    <RotateCcw className="w-5 h-5 text-white group-hover/flip:rotate-180 transition-transform duration-500" />
                    <span className="text-sm font-bold">View Notes</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Focus & Stats */}
              <div className="lg:col-span-2 space-y-8">
                {/* Focus Mode */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-xl border border-white/50 relative overflow-hidden group hover:shadow-2xl transition-all duration-300">
                  <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Target className="w-32 h-32" />
                  </div>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                      <Target className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      Current Focus
                    </h2>
                  </div>

                  {highPriorityTask ? (
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                            High Priority
                          </span>
                          <span className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                            {
                              subjects.find(
                                (s) => s.id === highPriorityTask.subjectId
                              )?.name
                            }
                          </span>
                        </div>
                        <h3 className="text-3xl font-bold text-gray-900 mb-3">
                          {highPriorityTask.title}
                        </h3>
                        <p className="text-gray-500 leading-relaxed">
                          Complete this task to maintain your momentum. Focus on
                          understanding the core concepts.
                        </p>
                      </div>
                      <button
                        onClick={() => navigate("/sessions")}
                        className="bg-black text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-gray-200"
                      >
                        <Play className="w-5 h-5 fill-current" />
                        Start Session
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-400 text-lg">
                        No high priority tasks right now. You're clearer than
                        crystal!
                      </p>
                      <button
                        onClick={() => navigate("/tasks")}
                        className="mt-4 text-indigo-600 font-bold hover:underline"
                      >
                        Pick a task from backlog
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/70 backdrop-blur-lg p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-green-100 text-green-600 rounded-xl">
                        <CheckSquare className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-bold text-gray-800">
                        {completedTasks.length}/{todayTasks.length}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Tasks Completed
                    </p>
                  </div>

                  <div className="bg-white/70 backdrop-blur-lg p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                        <Clock className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-bold text-gray-800">
                        {studyHours}h {studyMins}m
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Study Time
                    </p>
                  </div>

                  <div className="bg-white/70 backdrop-blur-lg p-5 rounded-3xl border border-white/60 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-bold text-gray-800">
                        {todaySessions.length}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Sessions
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-5 rounded-3xl shadow-lg shadow-indigo-200 text-white cursor-pointer hover:scale-[1.02] transition-all flex flex-col justify-center items-center gap-2 group">
                    <div className="p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-all">
                      <Plus className="w-6 h-6" />
                    </div>
                    <p className="font-bold text-sm">Quick Add</p>
                  </div>
                </div>

                {/* Timeline / Schedule */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-lg border border-white/50">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gray-400" /> Today's
                      Schedule
                    </h3>
                    <button
                      onClick={() => navigate("/calendar")}
                      className="text-sm font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      View Calendar
                    </button>
                  </div>

                  <div className="relative border-l-2 border-dashed border-gray-200 ml-4 space-y-8 pb-4">
                    {todayEvents.filter((e) => e.type === "exam").length ===
                      0 &&
                      todayTasks.length === 0 && (
                        <div className="pl-8 py-4 text-gray-400 italic">
                          No scheduled exams or tasks for today.
                        </div>
                      )}

                    {todayEvents
                      .filter((e) => e.type === "exam")
                      .map((event) => (
                        <div key={event.id} className="relative pl-8 group">
                          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-sm transition-all bg-red-500" />
                          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm group-hover:shadow-md group-hover:border-indigo-100 transition-all">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                                  Exam
                                </p>
                                <h4 className="font-bold text-gray-900">
                                  {event.title}
                                </h4>
                              </div>
                              <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">
                                All Day
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                    {todayTasks.slice(0, 3).map((task) => (
                      <div key={task.id} className="relative pl-8 group">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-500 border-4 border-white shadow-sm" />
                        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm group-hover:shadow-md group-hover:border-indigo-100 transition-all flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                              Task
                            </p>
                            <h4 className="font-bold text-gray-900">
                              {task.title}
                            </h4>
                          </div>
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              task.completed
                                ? "bg-green-100 border-green-500 text-green-600"
                                : "border-gray-200"
                            }`}
                          >
                            {task.completed && (
                              <CheckSquare className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Mini Widgets */}
              <div className="space-y-6">
                {/* Progress Widget */}
                <div className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                  <h3 className="text-lg font-bold mb-6 relative z-10">
                    Daily Progress
                  </h3>

                  <div className="flex items-center justify-center mb-6 relative z-10">
                    <div className="relative w-40 h-40">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="80"
                          cy="80"
                          r="70"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="transparent"
                          className="text-gray-700"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="70"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={440}
                          strokeDashoffset={
                            440 -
                            440 *
                              (completedTasks.length / (todayTasks.length || 1))
                          }
                          className="text-lime-400 transition-all duration-1000 ease-out"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold">
                          {Math.round(
                            (completedTasks.length / (todayTasks.length || 1)) *
                              100
                          )}
                          %
                        </span>
                        <span className="text-xs text-gray-400 uppercase tracking-widest">
                          Done
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-center text-gray-400 text-sm relative z-10">
                    You have completed {completedTasks.length} out of{" "}
                    {todayTasks.length} tasks today. Keep it up!
                  </p>
                </div>

                {/* Up Next / Suggestions */}
                <div className="bg-white/50 backdrop-blur-md rounded-[2rem] p-6 border border-white/60">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest  flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" /> AI
                      Suggestions
                    </h3>

                    {/* refresh suggestions button */}
                    <button onClick={refreshSuggestions}>
                      <RotateCcw className="w-5 h-5 text-gray-300 hover:rotate-180 transition-transform duration-500" />
                    </button>
                  </div>

                  {isSuggestionLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                      <span className="ml-2 text-gray-500">
                        Generating suggestions...
                      </span>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Brain className="w-12 h-12 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">
                        No suggestions yet. Check back soon!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {suggestions.slice(0, 5).map((suggestion) => {
                        // Icon based on suggestion type
                        const IconComponent =
                          {
                            overdue: AlertTriangle,
                            exam: CalendarDays,
                            neglected: BookOpen,
                            break: Coffee,
                            hydration: Droplet,
                            progress: TrendingUp,
                            ai: Brain,
                          }[suggestion.type] || Sparkles;

                        // Border color based on priority
                        const borderColor =
                          {
                            high: "border-red-300 bg-red-50/50",
                            medium: "border-amber-300 bg-amber-50/50",
                            low: "border-indigo-200 bg-indigo-50/50",
                          }[suggestion.priority] || "border-gray-200";

                        // Priority badge
                        const priorityBadge = {
                          high: (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                              URGENT
                            </span>
                          ),
                          medium: (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
                              Important
                            </span>
                          ),
                          low: null,
                        }[suggestion.priority];

                        return (
                          <div
                            key={suggestion.id}
                            className={`relative p-4 bg-white rounded-2xl shadow-sm border-2 ${borderColor} hover:border-indigo-300 transition-all group cursor-pointer`}
                            onClick={() => handleSuggestionClick(suggestion)}
                          >
                            {/* Dismiss button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                dismissSuggestion(suggestion.id);
                              }}
                              className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4 text-gray-400" />
                            </button>

                            <div className="flex items-start gap-3">
                              <div
                                className={`p-2 rounded-xl ${
                                  suggestion.priority === "high"
                                    ? "bg-red-100"
                                    : suggestion.priority === "medium"
                                    ? "bg-amber-100"
                                    : "bg-indigo-100"
                                }`}
                              >
                                <IconComponent
                                  className={`w-5 h-5 ${
                                    suggestion.priority === "high"
                                      ? "text-red-600"
                                      : suggestion.priority === "medium"
                                      ? "text-amber-600"
                                      : "text-indigo-600"
                                  }`}
                                />
                              </div>

                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-bold text-gray-800">
                                    {suggestion.title}
                                  </h4>
                                  {priorityBadge}
                                </div>
                                <p className="text-sm text-gray-600 mb-1">
                                  {suggestion.description}
                                </p>
                                <p className="text-xs text-gray-400 italic">
                                  {suggestion.reason}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BACK FACE: Whiteboard / Sticky Notes */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-gray-200 ${
            isFlipped ? "" : "pointer-events-none"
          }`}
        >
          {/* Dot Grid Background */}
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(#94a3b8 1.5px, transparent 1.5px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative z-10 h-full overflow-y-auto p-10 custom-scrollbar">
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-between items-center mb-12 sticky top-0 z-50 py-4 bg-white/5 backdrop-blur-sm rounded-2xl px-4">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg shadow-indigo-200">
                    <StickyNote className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                      Brainstorming Board
                    </h2>
                  </div>
                </div>
                <button
                  onClick={() => setIsFlipped(false)}
                  className="bg-slate-800 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 hover:bg-slate-900 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
                >
                  <RotateCcw className="w-4 h-4 -scale-x-100" />
                  Back to Dashboard
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8 pb-20">
                {todayEvents.map((event, i) => {
                  const colors = [
                    "bg-[#fff740]", // Classic Yellow
                    "bg-[#feff9c]", // Light Yellow
                    "bg-[#7afcff]", // Cyan
                    "bg-[#ff7eb9]", // Pink
                    "bg-[#7afcff]", // Light Blue
                  ];
                  // Deterministic random rotation based on index
                  const rotation = i % 2 === 0 ? "rotate-1" : "-rotate-1";
                  const color = colors[i % colors.length];

                  return (
                    <div
                      key={event.id}
                      className={`
                               relative ${color} p-6 h-[240px] flex flex-col justify-between 
                               shadow-[0_10px_20px_rgba(0,0,0,0.15)] 
                               hover:shadow-[0_20px_30px_rgba(0,0,0,0.2)] 
                               transition-all duration-300 ease-out group cursor-move
                               hover:z-20 hover:scale-105 ${rotation}
                            `}
                    >
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-3 leading-snug">
                          {event.title}
                        </h3>
                        <p className="text-slate-800 text-sm font-medium leading-relaxed font-handwriting h-[120px] overflow-hidden">
                          {event.description ||
                            "• Add details for this task\n• Prepare materials\n• Check requirements"}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-black/5 flex justify-between items-center relative">
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest bg-white/20 px-2 py-1 rounded">
                          {formattedDate}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(
                              activeMenuId === event.id ? null : event.id
                            );
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-black/10 rounded-full"
                        >
                          <MoreHorizontal className="w-4 h-4 text-slate-700" />
                        </button>

                        {/* Dropdown Menu */}
                        {activeMenuId === event.id && (
                          <div className="absolute right-0 bottom-10 bg-white rounded-xl shadow-2xl border border-gray-100 p-2 z-50 min-w-[140px] animate-in fade-in zoom-in-95 duration-200">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(event);
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                            >
                              <Edit2 className="w-4 h-4" /> Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNote(event.id);
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Add Note Button */}
                <div
                  onClick={() => {
                    setEditingNote(null);
                    setIsAddingNote(true);
                  }}
                  className="h-[240px] border-3 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:text-indigo-500 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center mb-3 transition-colors">
                    <Plus className="w-8 h-8" />
                  </div>
                  <span className="font-bold text-sm uppercase tracking-wider">
                    New Note
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Add/Edit Note Modal */}
          {isAddingNote && (
            <div
              className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingNote ? "Edit Notes" : "Create Sticky Note"}
                  </h3>
                  <button
                    onClick={() => setIsAddingNote(false)}
                    className="p-2 hover:bg-gray-100 rounded-full"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    handleSaveNote({
                      title: formData.get("title"),
                      description: formData.get("description"),
                      type: "note",
                    });
                  }}
                >
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Title
                      </label>
                      <input
                        name="title"
                        defaultValue={editingNote?.title || ""}
                        autoFocus
                        required
                        placeholder="e.g. Project Ideas"
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all font-bold text-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Details
                      </label>
                      <textarea
                        name="description"
                        defaultValue={editingNote?.description || ""}
                        placeholder="Write your thoughts here..."
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-600 resize-none font-medium"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-8">
                    <button
                      type="button"
                      onClick={() => setIsAddingNote(false)}
                      className="flex-1 px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                    >
                      {editingNote ? "Save Changes" : "Add Note"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Mood Picker - Floating Widget */}
      <QuickMoodPicker variant="compact" />
    </div>
  );
};

export default Today;
