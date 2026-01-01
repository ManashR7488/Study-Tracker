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
    <div className={`bg-white rounded-2xl p-5 shadow-sm border transition-all duration-300 group hover:shadow-md ${task.completed ? 'opacity-75' : ''} ${isOverdue ? 'border-red-200' : 'border-gray-100'}`}>
      <div className="flex items-start gap-4">
        <button 
          onClick={() => onToggle(task.id)}
          className="mt-1 flex-shrink-0 text-gray-300 hover:text-indigo-600 transition-colors"
        >
          {task.completed ? (
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          ) : (
            <Circle className="w-6 h-6" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className={`text-lg font-semibold text-gray-800 truncate pr-4 ${task.completed ? 'line-through text-gray-500' : ''}`}>
              {task.title}
            </h3>
            
            <div className="relative flex-shrink-0">
              <button className="p-1 hover:bg-gray-50 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                <MoreVertical className="w-4 h-4 text-gray-400" />
              </button>
              
              <div className="hidden group-hover:block absolute right-0 top-6 bg-white shadow-xl rounded-xl border border-gray-100 p-1 z-10 w-32 animate-in fade-in zoom-in-95 duration-200">
                <button 
                  onClick={() => onEdit(task)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button 
                  onClick={() => onDelete(task.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          </div>

          <p className="text-gray-500 text-sm mt-1 line-clamp-2">{task.description}</p>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            {subject && (
              <span 
                className="px-2 py-0.5 rounded-md text-xs font-medium text-white"
                style={{ backgroundColor: subject.color }}
              >
                {subject.name}
              </span>
            )}
            
            {module && (
              <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-600">
                {module.name}
              </span>
            )}

            <span className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 mt-3 text-sm ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
            <Clock className="w-4 h-4" />
            <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
