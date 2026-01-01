
import React from 'react';
import { MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const SubjectCard = ({ subject, onEdit, onDelete }) => {
  const { modules } = useStudyStore();
  
  // Calculate progress
  const subjectModules = modules.filter(m => m.subjectId === subject.id);
  const totalTopics = subjectModules.reduce((acc, mod) => acc + mod.topics.length, 0);
  const completedTopics = subjectModules.reduce((acc, mod) => acc + mod.topics.filter(t => t.completed).length, 0);
  const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group relative overflow-hidden">
      <div 
        className="absolute top-0 left-0 w-2 h-full" 
        style={{ backgroundColor: subject.color }} 
      />
      
      <div className="flex justify-between items-start mb-4 pl-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800">{subject.name}</h3>
          <p className="text-gray-500 text-sm mt-1 line-clamp-2">{subject.description}</p>
        </div>
        <div className="relative">
          <button className="p-2 hover:bg-gray-50 rounded-full transition-colors opacity-0 group-hover:opacity-100">
            <MoreVertical className="w-5 h-5 text-gray-400" />
          </button>
          {/* Simple dropdown for demo purposes - in production use a proper dropdown component */}
          <div className="hidden group-hover:block absolute right-0 top-8 bg-white shadow-xl rounded-xl border border-gray-100 p-1 z-10 w-32 animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => onEdit(subject)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
            <button 
              onClick={() => onDelete(subject.id)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="pl-4 mt-6">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>Progress</span>
          <span className="font-medium text-gray-700">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${progress}%`, 
              backgroundColor: subject.color 
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SubjectCard;
