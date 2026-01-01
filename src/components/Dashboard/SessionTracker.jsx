import React, { useState } from 'react';
import { Timer, Play, RotateCcw } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const SessionTracker = () => {
  const { subjects, addSession, sessions } = useStudyStore();
  const [subjectId, setSubjectId] = useState('');
  const [duration, setDuration] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const handleLog = (e) => {
    e.preventDefault();
    if (!subjectId || !duration) return;

    addSession({
      id: crypto.randomUUID(),
      subjectId,
      date,
      duration: parseInt(duration),
    });

    setDuration('');
    // Keep subject and date for convenience
  };

  // Get recent sessions with subject details
  const recentSessions = sessions
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
    .map(session => ({
      ...session,
      subject: subjects.find(s => s.id === session.subjectId)
    }));

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Timer className="w-5 h-5 text-indigo-500" />
        Log Study Session
      </h3>

      <form onSubmit={handleLog} className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none"
            required
          >
            <option value="">Select subject...</option>
            {subjects.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
              placeholder="e.g. 45"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4" />
          Log Session
        </button>
      </form>

      {recentSessions.length > 0 && (
        <div className="border-t border-gray-100 pt-4">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Recent Sessions</h4>
          <div className="space-y-3">
            {recentSessions.map(session => (
              <div key={session.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: session.subject?.color || '#ccc' }}
                  />
                  <span className="text-gray-700 font-medium">{session.subject?.name || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-500">
                  <span>{session.duration}m</span>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{session.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionTracker;
