import React from 'react';
import { MoreVertical, Edit2, Trash2, Calendar, CheckCircle2, Circle, Clock } from 'lucide-react';

const TaskCard = ({ task, subject, module, onEdit, onDelete, onToggle }) => {
  const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
  
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-600';
      case 'medium': return 'bg-amber-100 text-amber-600';
      case 'low': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (


    <div className={`
        group relative flex items-center gap-4 p-3 rounded-xl transition-all duration-200 border-b border-gray-100 last:border-0 hover:bg-white/60 hover:shadow-sm
        ${task.completed ? 'opacity-50' : 'opacity-100'}
    `}>
         {/* Priority Dot */}
         <div className={`w-2 h-2 rounded-full shrink-0 ${
            task.priority === 'high' ? 'bg-red-400 shadow-sm shadow-red-200' :
            task.priority === 'medium' ? 'bg-amber-400' :
            'bg-emerald-300'
         }`} />

        <button 
          onClick={() => onToggle(task.id)}
          className={`
            shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200
            ${task.completed 
                ? 'bg-indigo-500 border-indigo-500 text-white' 
                : 'border-gray-300 hover:border-indigo-400 text-transparent'
            }
          `}
        >
          <CheckCircle2 className={`w-3.5 h-3.5 ${task.completed ? 'scale-100' : 'scale-0'} transition-transform`} />
        </button>

        <div className="flex-1 min-w-0 flex items-center gap-4">
            <h3 className={`text-sm font-medium text-gray-800 truncate transition-all flex-1 ${task.completed ? 'line-through text-gray-400' : ''}`}>
              {task.title}
            </h3>
            
            <div className="flex items-center gap-3">
                 {/* Badges */}
                {subject && (
                    <span 
                        className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white opacity-60 group-hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: subject.color }}
                    >
                        {subject.name}
                    </span>
                )}
                
                {/* Date */}
                <span className={`text-xs font-medium flex items-center gap-1 ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                    {isOverdue && !task.completed && <Clock className="w-3 h-3" />}
                    {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
            </div>
        </div>

       {/* Floating Action Buttons */}
       <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
          <button 
             onClick={() => onEdit(task)}
             className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button 
             onClick={() => onDelete(task.id)}
             className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
       </div>
    </div>
  );
};

export default TaskCard;
