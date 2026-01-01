
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Book, FolderTree, CheckSquare, GraduationCap, Timer, Calendar, Bot, Sparkles } from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Today', path: '/today', icon: Sparkles },
    { name: 'Subjects', path: '/subjects', icon: Book },
    { name: 'Modules', path: '/modules', icon: FolderTree },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Sessions', path: '/sessions', icon: Timer },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'AI Assistant', path: '/chat', icon: Bot },
  ];

  return (
    <div className="h-screen w-64 bg-white/50 backdrop-blur-xl border-r border-gray-200 flex flex-col fixed left-0 top-0 z-50 transition-all duration-300">
      <div className="p-6 flex items-center gap-3 border-b border-gray-100">
        <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-200">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          StudyTracker
        </span>
      </div>

      <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 group'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`w-5 h-5 transition-transform duration-300 ${
                    isActive ? 'scale-110' : 'group-hover:scale-110'
                  }`}
                />
                <span>{item.name}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl group-hover:scale-110 transition-transform duration-500" />
          <p className="text-white font-medium relative z-10">Keep growing!</p>
          <p className="text-indigo-100 text-sm mt-1 relative z-10">Track your progress every day.</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
