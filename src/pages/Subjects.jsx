import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import SubjectCard from '../components/Subjects/SubjectCard';
import SubjectForm from '../components/Subjects/SubjectForm';

const Subjects = () => {
  const { subjects, addSubject, updateSubject, deleteSubject, searchQuery } = useStudyStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const filteredSubjects = subjects.filter(sub => 
    sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    sub.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = (data) => {
    addSubject({
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    });
  };

  const handleUpdate = (data) => {
    if (editingSubject) {
      updateSubject(editingSubject.id, data);
      setEditingSubject(null);
    }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setIsFormOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this subject?')) {
      deleteSubject(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-gray-600">Overview</h2>
          <p className="text-gray-400 text-sm">Manage your study subjects and progress</p>
        </div>
        <button
          onClick={() => {
            setEditingSubject(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200"
        >
          <Plus className="w-5 h-5" />
          <span>Add Subject</span>
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No subjects yet</h3>
          <p className="text-gray-500 text-center max-w-sm mb-6">
            Get started by adding your first subject. You can then add modules and tasks to track your progress.
          </p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
          >
            Create your first subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <SubjectForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={editingSubject ? handleUpdate : handleCreate}
        initialData={editingSubject}
      />
    </div>
  );
};

export default Subjects;
