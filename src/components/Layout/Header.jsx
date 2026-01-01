import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bell, Search, Settings } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const Header = () => {
  const location = useLocation();
  const { searchQuery, setSearchQuery } = useStudyStore();

  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/': return 'Dashboard';
      case '/subjects': return 'Subjects';
      case '/modules': return 'Modules';
      case '/tasks': return 'Tasks';
      case '/sessions': return 'Sessions';
      case '/calendar': return 'Calendar';
      case '/chat': return 'AI Assistant';
      default: return 'Overview';
    }
  };

  return (
    <header className="h-16 px-8 flex items-center justify-between sticky top-0 bg-white/50 backdrop-blur-sm z-40 border-b border-gray-100 mb-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{getPageTitle(location.pathname)}</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative hidden md:block group">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 group-hover:text-indigo-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
          />
        </div>
        
        <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-indigo-600">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <Link to="/settings" className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-indigo-600">
           <Settings className="w-5 h-5" />
        </Link>
        
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white ring-2 ring-indigo-100">
          U
        </div>
      </div>
    </header>
  );
};

export default Header;
