import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const ModuleForm = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const { subjects } = useStudyStore();
  const [formData, setFormData] = useState({
    name: '',
    subjectId: '',
    topics: [],
  });
  const [newTopic, setNewTopic] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        subjectId: subjects.length > 0 ? subjects[0].id : '',
        topics: [],
      });
    }
  }, [initialData, isOpen, subjects]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subjectId) {
      alert('Please select a subject first!');
      return;
    }
    onSubmit(formData);
    onClose();
  };

  const addTopic = (e) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      topics: [
        ...prev.topics,
        { id: crypto.randomUUID(), name: newTopic, completed: false }
      ]
    }));
    setNewTopic('');
  };

  const removeTopic = (id) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t.id !== id)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'Edit Module' : 'New Module'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="moduleForm" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Module Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
                placeholder="e.g. Calculus I"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <select
                value={formData.subjectId}
                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none"
                disabled={subjects.length === 0}
              >
                {subjects.length === 0 ? (
                  <option>No subjects available</option>
                ) : (
                  subjects.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))
                )}
              </select>
              {subjects.length === 0 && (
                <p className="text-red-500 text-sm mt-1">Please create a subject first.</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Topics</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTopic(e)}
                  className="flex-1 px-4 py-2 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
                  placeholder="Add a topic..."
                />
                <button
                  type="button"
                  onClick={addTopic}
                  className="p-2 bg-indigo-100 text-indigo-600 rounded-xl hover:bg-indigo-200 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-2">
                {formData.topics.map((topic) => (
                  <div key={topic.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl group hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-100 transition-all">
                    <span className="text-sm text-gray-700">{topic.name}</span>
                    <button
                      type="button"
                      onClick={() => removeTopic(topic.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {formData.topics.length === 0 && (
                  <p className="text-gray-400 text-sm italic text-center py-2">No topics added yet</p>
                )}
              </div>
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white">
          <button
            form="moduleForm"
            type="submit"
            disabled={subjects.length === 0}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200 disabled:shadow-none"
          >
            {initialData ? 'Save Changes' : 'Create Module'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleForm;
