import React, { useState } from 'react';
import { Plus, CheckSquare, CheckCircle2 } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import TaskCard from '../components/Tasks/TaskCard';
import TaskForm from '../components/Tasks/TaskForm';

const Tasks = () => {
  const { tasks, subjects, modules, addTask, updateTask, deleteTask, toggleTaskComplete, searchQuery } = useStudyStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'todo', 'completed'

  const handleCreate = (data) => {
    addTask({
      id: crypto.randomUUID(),
      ...data,
      completed: false,
    });
  };

  const handleUpdate = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      setEditingTask(null);
    }
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  // Grouping Logic
  const getTaskGroups = () => {
    const groups = {
        overdue: [],
        today: [],
        upcoming: [],
        completed: []
    };

    const today = new Date();
    today.setHours(0,0,0,0);

    tasks.forEach(task => {
        // Filter logic
        if (!task.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
            !task.description.toLowerCase().includes(searchQuery.toLowerCase())) {
            return;
        }

        if (task.completed) {
            groups.completed.push(task);
            return;
        }

        const taskDate = new Date(task.dueDate);
        taskDate.setHours(0,0,0,0);

        if (taskDate < today) {
            groups.overdue.push(task);
        } else if (taskDate.getTime() === today.getTime()) {
            groups.today.push(task);
        } else {
            groups.upcoming.push(task);
        }
    });

    // Sort items within groups
    const sortFn = (a, b) => new Date(a.dueDate) - new Date(b.dueDate);
    groups.overdue.sort(sortFn);
    groups.today.sort(sortFn);
    groups.upcoming.sort(sortFn);
    groups.completed.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate)); // Most recent completed first

    return groups;
  };

  const groups = getTaskGroups();
  const hasTasks = Object.values(groups).some(g => g.length > 0);

  const renderTaskGroup = (title, groupTasks, icon, colorClass) => {
    if (groupTasks.length === 0) return null;
    return (
        <div className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h3 className={`font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2 ${colorClass}`}>
                {icon}
                {title}
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full ml-auto">{groupTasks.length}</span>
            </h3>
            <div className="space-y-2">
                {groupTasks.map(task => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        subject={subjects.find(s => s.id === task.subjectId)}
                        module={modules.find(m => m.id === task.moduleId)}
                        onEdit={(t) => { setEditingTask(t); setIsFormOpen(true); }}
                        onDelete={handleDelete}
                        onToggle={toggleTaskComplete}
                    />
                ))}
            </div>
        </div>
    );
  };

  return (
    <div className="relative h-full flex flex-col -">
        {/* Header & Actions */}
        <div className="sticky w-full top-16 z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 px-4 py-4 -mt-4 bg-gray-50/95 backdrop-blur-xl border-b border-gray-100/50 shadow-sm transition-all duration-300">
             {/* Filter Toggles */}
             <div className="flex bg-white p-1 rounded-xl self-start sm:self-auto shadow-sm border border-gray-100">
                {['todo', 'overdue', 'completed', 'all'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all duration-200 ${
                        filter === f 
                            ? 'bg-gray-900 text-white shadow-md' 
                            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            <button
                onClick={() => { setEditingTask(null); setIsFormOpen(true); }}
                className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-105 active:scale-95 text-sm"
            >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New Task</span>
            </button>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto px-1 pt-4 custom-scrollbar">
            {!hasTasks ? (
                 <div className="h-full flex flex-col items-center justify-center text-gray-400 pb-20">
                    <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-gray-100">
                        <CheckSquare className="w-10 h-10 text-gray-300" />
                    </div>
                    <p className="font-medium text-lg text-gray-600">All caught up</p>
                    <p className="text-sm opacity-60">Enjoy your free time!</p>
                </div>
            ) : (
                <div className="max-w-5xl mx-auto w-full">
                    {/* Filter logic applied in rendering */}
                    {(filter === 'all' || filter === 'todo') && renderTaskGroup('Today', groups.today, <CheckSquare className="w-4 h-4" />, 'text-indigo-600')}
                    {(filter === 'all' || filter === 'todo') && renderTaskGroup('Upcoming', groups.upcoming, <CheckSquare className="w-4 h-4" />, 'text-gray-500')}
                    {(filter === 'all' || filter === 'todo' || filter === 'overdue') && renderTaskGroup('Overdue', groups.overdue, <CheckSquare className="w-4 h-4" />, 'text-red-500')}
                    
                    {/* Completed Section - only show if All or Completed filter is active */}
                    {(filter === 'all' || filter === 'completed') && groups.completed.length > 0 && (
                        <>
                            {(filter === 'all') && <div className="h-px bg-gray-200 my-8 w-full" />}
                            {renderTaskGroup('Completed', groups.completed, <CheckCircle2 className="w-4 h-4" />, 'text-emerald-600 opacity-75')}
                        </>
                    )}
                </div>
            )}
        </div>

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        initialData={editingTask}
      />
    </div>
  );
};

export default Tasks;
