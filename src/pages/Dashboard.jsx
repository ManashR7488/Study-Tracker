import React, { useEffect, useState } from "react";
import {
  Book,
  CheckSquare,
  Clock,
  Trophy,
  ArrowRight,
  Activity,
  Timer,
  Bot,
  Download,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useStudyStore } from "../store/useStudyStore";

import SessionTracker from "../components/Dashboard/SessionTracker";
import ExportImportModal from "../components/Dashboard/ExportImportModal"; // Wait, I should remove this import too
// Actually I will remove the import in a separate block or manually in my head? No I must do it.

const StatCard = ({ title, value, label, icon: Icon, color }) => (
  <div
    className={`p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow bg-white`}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
        <p
          className={`text-xs font-medium px-2 py-1 rounded-full bg-opacity-10 inline-block ${color.bg} ${color.text}`}
        >
          {label}
        </p>
      </div>
      <div className={`p-3 rounded-xl ${color.bg} ${color.text}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { subjects, modules, tasks, sessions } = useStudyStore();
// Remove showExportModal state
  const totalSubjects = subjects.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const totalStudyMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10;

  // Calculate overall progress
  const totalTopics = modules.reduce((acc, mod) => acc + mod.topics.length, 0);
  const completedTopics = modules.reduce(
    (acc, mod) => acc + mod.topics.filter((t) => t.completed).length,
    0
  );
  const overallProgress =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  // Get upcoming tasks
  const upcomingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const [currentTime, setCurrentTime] = useState(getCurrentTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {getGreeting()}, Student! 👋
          </h1>
          <p className="text-sm text-black font-extrabold">{currentTime}</p>
          <p className="text-gray-500 mt-1">
            Here's what's happening with your studies today.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/chat"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            <Bot className="w-4 h-4 mr-2" />
            <span>AI Assistant</span>
          </Link>
          <Link
            to="/tasks"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
          >
            <span>View all tasks</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Subjects"
          value={totalSubjects}
          label="Active Courses"
          icon={Book}
          color={{
            name: "indigo",
            bg: "bg-indigo-50",
            text: "text-indigo-600",
          }}
        />
        <StatCard
          title="Tasks Pending"
          value={pendingTasks}
          label="Needs Attention"
          icon={Clock}
          color={{ name: "amber", bg: "bg-amber-50", text: "text-amber-600" }}
        />
        <StatCard
          title="Study Time"
          value={`${totalStudyHours}h`}
          label="Total Hours"
          icon={Timer}
          color={{ name: "green", bg: "bg-green-50", text: "text-green-600" }}
        />
        <StatCard
          title="Overall Progress"
          value={`${overallProgress}%`}
          label="Keep it up"
          icon={Activity}
          color={{
            name: "purple",
            bg: "bg-purple-50",
            text: "text-purple-600",
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Subject Progress */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Subject Progress
              </h3>
              <Link
                to="/subjects"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View All
              </Link>
            </div>

            <div className="space-y-6">
              {subjects.length === 0 ? (
                <p className="text-gray-400 text-center py-8">
                  No subjects added yet.
                </p>
              ) : (
                subjects.slice(0, 5).map((subject) => {
                  const subjectModules = modules.filter(
                    (m) => m.subjectId === subject.id
                  );
                  const subTopics = subjectModules.reduce(
                    (acc, mod) => acc + mod.topics.length,
                    0
                  );
                  const subCompleted = subjectModules.reduce(
                    (acc, mod) =>
                      acc + mod.topics.filter((t) => t.completed).length,
                    0
                  );
                  const progress =
                    subTopics > 0
                      ? Math.round((subCompleted / subTopics) * 100)
                      : 0;

                  return (
                    <div key={subject.id} className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-sm"
                            style={{ backgroundColor: subject.color }}
                          >
                            {subject.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800">
                              {subject.name}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {subjectModules.length} Modules • {subTopics}{" "}
                              Topics
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-gray-700">
                          {progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Session Tracker & Upcoming */}
        <div className="space-y-8">
          <SessionTracker />

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              Upcoming Tasks
            </h3>

            <div className="space-y-4">
              {upcomingTasks.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckSquare className="w-6 h-6 text-green-500" />
                  </div>
                  <p className="text-gray-500 text-sm">All caught up!</p>
                  <p className="text-gray-400 text-xs mt-1">
                    No pending tasks found
                  </p>
                </div>
              ) : (
                upcomingTasks.map((task) => {
                  const subject = subjects.find((s) => s.id === task.subjectId);
                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-100 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                          style={{
                            backgroundColor: subject?.color || "#9CA3AF",
                          }}
                        >
                          {subject?.name || "Unknown"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            task.priority === "high"
                              ? "bg-red-100 text-red-600"
                              : task.priority === "medium"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-green-100 text-green-600"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <h5 className="font-semibold text-gray-800 line-clamp-1 mb-1">
                        {task.title}
                      </h5>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(task.dueDate).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  );
                })
              )}

              {upcomingTasks.length > 0 && (
                <Link
                  to="/tasks"
                  className="block text-center text-sm font-medium text-indigo-600 hover:text-indigo-700 mt-4"
                >
                  View all tasks
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
