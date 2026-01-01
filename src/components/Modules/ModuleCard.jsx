import React, { useState } from 'react';
import { MoreVertical, Edit2, Trash2, ChevronDown, ChevronUp, CheckCircle2, Circle } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const ModuleCard = ({ module, subject, onEdit, onDelete }) => {
  const { updateModule } = useStudyStore();
  const [isExpanded, setIsExpanded] = useState(false);

  const completedTopics = module.topics.filter(t => t.completed).length;
  const progress = module.topics.length > 0 ? Math.round((completedTopics / module.topics.length) * 100) : 0;

  const toggleTopic = (topicId) => {
    const updatedTopics = module.topics.map(t => 
      t.id === topicId ? { ...t, completed: !t.completed } : t
    );
    updateModule(module.id, { topics: updatedTopics });
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span 
              className="px-2 py-1 rounded-md text-xs font-medium text-white"
              style={{ backgroundColor: subject?.color || '#9CA3AF' }}
            >
              {subject?.name || 'Unknown Subject'}
            </span>
          </div>
          <h3 className="text-xl font-bold text-gray-800">{module.name}</h3>
        </div>
        
        <div className="relative">
          <button className="p-2 hover:bg-gray-50 rounded-full transition-colors opacity-0 group-hover:opacity-100">
            <MoreVertical className="w-5 h-5 text-gray-400" />
          </button>
          
          <div className="hidden group-hover:block absolute right-0 top-8 bg-white shadow-xl rounded-xl border border-gray-100 p-1 z-10 w-32 animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => onEdit(module)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg"
            >
              <Edit2 className="w-4 h-4" /> Edit
            </button>
            <button 
              onClick={() => onDelete(module.id)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>Progress ({completedTopics}/{module.topics.length})</span>
          <span className="font-medium text-gray-700">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ 
              width: `${progress}%`, 
              backgroundColor: subject?.color || '#4F46E5' 
            }}
          />
        </div>
      </div>

      <div className="border-t border-gray-50 pt-3">
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full text-sm text-gray-500 hover:text-indigo-600 transition-colors"
        >
          <span>{module.topics.length} Topics</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {isExpanded && (
          <div className="mt-3 space-y-2 animate-in slide-in-from-top-2 duration-200">
            {module.topics.map((topic) => (
              <div 
                key={topic.id} 
                onClick={() => toggleTopic(topic.id)}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer group/topic"
              >
                {topic.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300 group-hover/topic:text-indigo-500" />
                )}
                <span className={`text-sm ${topic.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {topic.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleCard;
