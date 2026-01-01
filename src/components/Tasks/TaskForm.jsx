import React, { useState, useEffect } from 'react';
import { X, Calendar } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const PRIORITIES = ['low', 'medium', 'high'];

const TaskForm = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const { subjects, modules } = useStudyStore();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    moduleId: '',
    dueDate: '',
    priority: 'medium',
  });

  const subjectModules = formData.subjectId 
    ? modules.filter(m => m.subjectId === formData.subjectId)
    : [];

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        moduleId: initialData.moduleId || '', // Handle optional module
      });
    } else {
      setFormData({
        title: '',
        description: '',
        subjectId: subjects.length > 0 ? subjects[0].id : '',
        moduleId: '',
        dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), // Tomorrow
        priority: 'medium',
      });
    }
  }, [initialData, isOpen, subjects]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subjectId) {
      alert('Please select a subject!');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'Edit Task' : 'New Task'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="taskForm" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
                placeholder="e.g. Complete Calculus Problem Set"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none resize-none h-24"
                placeholder="Details about the task..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => setFormData({ ...formData, subjectId: e.target.value, moduleId: '' })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none"
                  disabled={subjects.length === 0}
                >
                  {subjects.length === 0 ? (
                    <option>No subjects</option>
                  ) : (
                    subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Module (Optional)</label>
                <select
                  value={formData.moduleId}
                  onChange={(e) => setFormData({ ...formData, moduleId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none"
                  disabled={!formData.subjectId || subjectModules.length === 0}
                >
                  <option value="">None</option>
                  {subjectModules.map(mod => (
                    <option key={mod.id} value={mod.id}>{mod.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none capitalize"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white">
          <button
            form="taskForm"
            type="submit"
            disabled={subjects.length === 0}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200 disabled:shadow-none"
          >
            {initialData ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskForm;
