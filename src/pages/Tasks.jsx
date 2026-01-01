import React, { useState } from 'react';
import { Plus, CheckSquare } from 'lucide-react';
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

  const filteredTasks = tasks
    .filter(t => {
      if (filter === 'todo' && t.completed) return false;
      if (filter === 'completed' && !t.completed) return false;
      return t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
             t.description.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)); // Sort by due date

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-gray-600">Tasks</h2>
          <p className="text-gray-400 text-sm">Stay on top of your responsibilities</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-100">
            {['all', 'todo', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  filter === f 
                    ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                } capitalize`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Task</span>
          </button>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <CheckSquare className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No tasks found</h3>
          <p className="text-gray-500 text-center max-w-sm mb-6">
            {filter === 'all' 
              ? "You haven't added any tasks yet." 
              : `No ${filter} tasks found.`}
          </p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
          >
            Create a task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              subject={subjects.find(s => s.id === task.subjectId)}
              module={modules.find(m => m.id === task.moduleId)}
              onEdit={(t) => {
                setEditingTask(t);
                setIsFormOpen(true);
              }}
              onDelete={handleDelete}
              onToggle={toggleTaskComplete}
            />
          ))}
        </div>
      )}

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
