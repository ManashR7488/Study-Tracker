import React, { useState } from 'react';
import { Plus, Filter } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import ModuleCard from '../components/Modules/ModuleCard';
import ModuleForm from '../components/Modules/ModuleForm';

const Modules = () => {
  const { modules, subjects, addModule, updateModule, deleteModule, searchQuery } = useStudyStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [filterSubject, setFilterSubject] = useState('all');

  const handleCreate = (data) => {
    addModule({
      id: crypto.randomUUID(),
      ...data,
      progress: 0, 
    });
  };

  const handleUpdate = (data) => {
    if (editingModule) {
      updateModule(editingModule.id, data);
      setEditingModule(null);
    }
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this module?')) {
      deleteModule(id);
    }
  };

  const filteredModules = modules.filter(m => {
    const matchesSubject = filterSubject === 'all' || m.subjectId === filterSubject;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-gray-600">Modules</h2>
          <p className="text-gray-400 text-sm">Organize your subjects into manageable chunks</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Filter className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 group-hover:text-indigo-500 transition-colors" />
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="pl-9 pr-8 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-medium text-gray-600 focus:ring-2 focus:ring-indigo-100 outline-none appearance-none cursor-pointer hover:border-indigo-100 transition-all shadow-sm"
            >
              <option value="all">All Subjects</option>
              {subjects.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              setEditingModule(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Module</span>
          </button>
        </div>
      </div>

      {filteredModules.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <Filter className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No modules found</h3>
          <p className="text-gray-500 text-center max-w-sm mb-6">
            {filterSubject === 'all' 
              ? "You haven't added any modules yet." 
              : "No modules found for this subject."}
          </p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
          >
            Create a module
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              subject={subjects.find(s => s.id === module.subjectId)}
              onEdit={(mod) => {
                setEditingModule(mod);
                setIsFormOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ModuleForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingModule(null);
        }}
        onSubmit={editingModule ? handleUpdate : handleCreate}
        initialData={editingModule}
      />
    </div>
  );
};

export default Modules;
