import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock, Calendar, Timer, Trash2, Edit2, RotateCcw, Settings } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';

// Sound notification function
const playBeep = () => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.frequency.value = 800;
  oscillator.type = 'sine';
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
};

const ActiveSession = () => {
  const { activeSession, subjects, pauseSession, resumeSession, endSession, cancelSession } = useStudyStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let interval;
    if (activeSession && activeSession.status === 'running') {
      // Calculate initial offset based on how much time had passed when component mounted vs store start time
      // Actually simpler: just re-calc "total elapsed" every tick based on store
      
      const tick = () => {
        const now = Date.now();
        const currentSegment = now - activeSession.startTime;
        setElapsed(activeSession.accumulatedTime + currentSegment);
      };

      interval = setInterval(tick, 1000);
      tick(); // Immediate update
    } else if (activeSession && activeSession.status === 'paused') {
      setElapsed(activeSession.accumulatedTime);
    }
    return () => clearInterval(interval);
  }, [activeSession]);

  if (!activeSession) return null;

  const subject = subjects.find(s => s.id === activeSession.subjectId);
  const hours = Math.floor(elapsed / 1000 / 60 / 60);
  const minutes = Math.floor((elapsed / 1000 / 60) % 60);
  const seconds = Math.floor((elapsed / 1000) % 60);

  const fmt = (n) => n.toString().padStart(2, '0');

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
      {/* Background decoration */}
      <div 
        className="absolute top-0 left-0 w-full h-2 transition-all duration-500"
        style={{ backgroundColor: subject?.color || '#eee' }}
      />
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 mb-3">
            <span className={`w-2 h-2 rounded-full ${activeSession.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
            {activeSession.status === 'running' ? 'Session in Progress' : 'Session Paused'}
          </div>
          <h2 className="text-3xl font-bold text-gray-800">{subject?.name}</h2>
          <p className="text-gray-500 mt-1">Keep focusing! You're doing great.</p>
        </div>

        <div className="flex flex-col items-center">
          <div className="text-6xl font-mono font-bold text-gray-800 tracking-wider mb-2">
            {fmt(hours)}:{fmt(minutes)}:{fmt(seconds)}
          </div>
          <div className="text-xs font-medium text-gray-400 uppercase tracking-widest">Duration</div>
        </div>

        <div className="flex items-center gap-4">
          {activeSession.status === 'running' ? (
            <button
              onClick={pauseSession}
              className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center hover:bg-amber-200 transition-colors"
            >
              <Pause className="w-6 h-6 fill-current" />
            </button>
          ) : (
            <button
              onClick={resumeSession}
              className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors"
            >
              <Play className="w-6 h-6 fill-current ml-1" />
            </button>
          )}
          
          <button
            onClick={endSession}
            className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            <Square className="w-5 h-5 fill-current" />
          </button>

          <button
            onClick={() => confirm('Discard this session?') && cancelSession()}
            className="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center hover:bg-gray-200 hover:text-gray-600 transition-colors"
            title="Cancel Session"
          >
            {/* <RotatingLines strokeColor="currentColor" width="16" /> */}
             <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const PomodoroActiveSession = () => {
  const { activeSession, subjects, pausePomodoro, resumePomodoro, completePomodoroPhase, endPomodoroSession, pomodoroSettings, pomodoroState } = useStudyStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let interval;
    if (activeSession && activeSession.status === 'running') {
      const tick = () => {
        const now = Date.now();
        const currentSegment = now - activeSession.startTime;
        setElapsed(activeSession.accumulatedTime + currentSegment);
      };

      interval = setInterval(tick, 1000);
      tick();
    } else if (activeSession && activeSession.status === 'paused') {
      setElapsed(activeSession.accumulatedTime);
    }
    return () => clearInterval(interval);
  }, [activeSession]);

  // Reset elapsed when phase changes to prevent immediate re-trigger
  useEffect(() => {
    if (activeSession?.isPomodoro) {
      setElapsed(0);
    }
  }, [activeSession?.pomodoroPhase]);

  // Auto-transition when phase completes
  useEffect(() => {
    if (!activeSession || activeSession.status !== 'running') return;
    
    const phaseDuration = activeSession.pomodoroPhase === 'work' 
      ? pomodoroSettings.workDuration 
      : activeSession.pomodoroPhase === 'longBreak' 
        ? pomodoroSettings.longBreakDuration 
        : pomodoroSettings.breakDuration;
    
    if (elapsed >= phaseDuration * 1000) {
      playBeep();
      completePomodoroPhase();
    }
  }, [elapsed, activeSession, pomodoroSettings, completePomodoroPhase]);

  if (!activeSession) return null;

  const subject = subjects.find(s => s.id === activeSession.subjectId);
  const phaseDuration = activeSession.pomodoroPhase === 'work' 
    ? pomodoroSettings.workDuration 
    : activeSession.pomodoroPhase === 'longBreak' 
      ? pomodoroSettings.longBreakDuration 
      : pomodoroSettings.breakDuration;
  
  const progressPercent = Math.min(100, (elapsed / 1000 / phaseDuration) * 100);
  const remaining = Math.max(0, phaseDuration - elapsed / 1000);
  const hours = Math.floor(remaining / 60 / 60);
  const minutes = Math.floor((remaining / 60) % 60);
  const seconds = Math.floor(remaining % 60);

  const fmt = (n) => n.toString().padStart(2, '0');

  const phaseColors = {
    work: { bg: 'from-red-50 to-orange-50', badge: 'bg-red-100 text-red-700', stroke: '#ef4444' },
    break: { bg: 'from-green-50 to-teal-50', badge: 'bg-green-100 text-green-700', stroke: '#10b981' },
    longBreak: { bg: 'from-green-50 to-teal-50', badge: 'bg-green-100 text-green-700', stroke: '#10b981' },
  };

  const currentPhase = phaseColors[activeSession.pomodoroPhase] || phaseColors.work;

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8 relative overflow-hidden">
      {/* Background gradient animation */}
      <div 
        className={`absolute inset-0 bg-linear-to-br ${currentPhase.bg} transition-all duration-1000`}
        style={{ opacity: 0.3 }}
      />
      
      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="flex flex-col items-center lg:items-start gap-4 text-center lg:text-left">
          {/* Phase Badge */}
          <div className={`px-4 py-2 rounded-full text-sm font-bold ${currentPhase.badge} ${activeSession.status === 'running' ? 'animate-pulse' : ''}`}>
            {activeSession.pomodoroPhase === 'work' ? '🍅 Focus Time' : activeSession.pomodoroPhase === 'longBreak' ? '☕ Long Break' : '☕ Short Break'}
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-gray-800">{subject?.name}</h2>
            <p className="text-gray-600 text-sm mt-2">Cycle {pomodoroState.currentCycle} • {pomodoroState.completedCycles} completed</p>
          </div>
        </div>

        {/* Circular Progress Ring */}
        <div className="flex flex-col items-center">
          <svg className="w-40 h-40 md:w-48 md:h-48" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#e5e7eb" strokeWidth="12" />
            <circle 
              cx="100" 
              cy="100" 
              r="90" 
              fill="none" 
              stroke={currentPhase.stroke} 
              strokeWidth="12" 
              strokeDasharray={`${progressPercent * 5.65} 565`} 
              strokeLinecap="round" 
              transform="rotate(-90 100 100)" 
              className="transition-all duration-1000" 
            />
            <text x="100" y="90" textAnchor="middle" className="text-4xl font-mono font-bold fill-gray-800">
              {fmt(hours)}:{fmt(minutes)}:{fmt(seconds)}
            </text>
            <text x="100" y="120" textAnchor="middle" className="text-sm fill-gray-500 uppercase tracking-wide">
              {activeSession.pomodoroPhase}
            </text>
          </svg>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 mt-4">
            <span className={`w-2 h-2 rounded-full ${activeSession.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
            {activeSession.status === 'running' ? 'In Progress' : 'Paused'}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {activeSession.status === 'running' ? (
            <button
              onClick={pausePomodoro}
              className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center hover:bg-amber-200 transition-colors"
            >
              <Pause className="w-6 h-6 fill-current" />
            </button>
          ) : (
            <button
              onClick={resumePomodoro}
              className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors"
            >
              <Play className="w-6 h-6 fill-current ml-1" />
            </button>
          )}
          
          <button
            onClick={completePomodoroPhase}
            className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-xl hover:bg-indigo-200 transition-colors text-sm font-medium whitespace-nowrap"
          >
            Skip to Next Phase
          </button>

          <button
            onClick={endPomodoroSession}
            className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            <Square className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};

const NewSessionForm = () => {
  const { subjects, startSession, startPomodoro } = useStudyStore();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isPomodoroMode, setIsPomodoroMode] = useState(false);

  const handleStart = () => {
    if (!selectedSubject) return;
    if (isPomodoroMode) {
      startPomodoro(selectedSubject);
    } else {
      startSession(selectedSubject);
    }
    setSelectedSubject('');
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Play className="w-5 h-5 text-indigo-500" />
        Start New Session
      </h3>
      
      {/* Pomodoro Toggle */}
      <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-xl">
        <label className="flex items-center gap-3 cursor-pointer">
          <input 
            type="checkbox" 
            checked={isPomodoroMode} 
            onChange={(e) => setIsPomodoroMode(e.target.checked)} 
            className="sr-only peer" 
          />
          <div className="w-11 h-6 bg-gray-200 peer-checked:bg-indigo-600 rounded-full peer-focus:ring-2 peer-focus:ring-indigo-300 transition-colors relative">
            <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full peer-checked:translate-x-5 transition-transform" />
          </div>
          <span className="text-sm font-medium text-gray-700">Pomodoro Mode</span>
        </label>
        {isPomodoroMode && (
          <p className="text-xs text-indigo-600 font-medium">🍅 Work/Break cycles</p>
        )}
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all outline-none appearance-none"
          >
            <option value="">Select a subject to study...</option>
            {subjects.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>
        <button
          disabled={!selectedSubject}
          onClick={handleStart}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 whitespace-nowrap"
        >
          Start Timer
        </button>
      </div>
    </div>
  );
};

const SessionHistory = () => {
  const { sessions, subjects, deleteSession } = useStudyStore();

  const sortedSessions = [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleDelete = (id) => {
    if (confirm('Delete this session record?')) {
      deleteSession(id);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-indigo-500" />
        Session History
      </h3>

      {sortedSessions.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Timer className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No study sessions recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSessions.map(session => {
            const subject = subjects.find(s => s.id === session.subjectId);
            return (
              <div key={session.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-gray-100 group">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm"
                    style={{ backgroundColor: subject?.color || '#ccc' }}
                  >
                    {subject?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{subject?.name || 'Unknown Subject'}</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="block text-xl font-bold text-gray-800">{session.duration}m</span>
                    <span className="text-xs text-gray-400 uppercase font-medium">Focused</span>
                  </div>
                  
                  <button 
                    onClick={() => handleDelete(session.id)}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PomodoroSettingsModal = ({ isOpen, onClose }) => {
  const { pomodoroSettings, updatePomodoroSettings } = useStudyStore();
  const [work, setWork] = useState(Math.round(pomodoroSettings.workDuration / 60));
  const [shortBreak, setShortBreak] = useState(Math.round(pomodoroSettings.breakDuration / 60));
  const [longBreak, setLongBreak] = useState(Math.round(pomodoroSettings.longBreakDuration / 60));
  const [cycles, setCycles] = useState(pomodoroSettings.cyclesBeforeLongBreak);
  
  const handleSave = () => {
    updatePomodoroSettings({
      workDuration: work * 60,
      breakDuration: shortBreak * 60,
      longBreakDuration: longBreak * 60,
      cyclesBeforeLongBreak: cycles,
    });
    onClose();
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl mx-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Pomodoro Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Work Duration (minutes)</label>
            <input 
              type="number" 
              value={work} 
              onChange={(e) => setWork(Math.max(1, +e.target.value))} 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Short Break (minutes)</label>
            <input 
              type="number" 
              value={shortBreak} 
              onChange={(e) => setShortBreak(Math.max(1, +e.target.value))} 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Long Break (minutes)</label>
            <input 
              type="number" 
              value={longBreak} 
              onChange={(e) => setLongBreak(Math.max(1, +e.target.value))} 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cycles Before Long Break</label>
            <input 
              type="number" 
              value={cycles} 
              onChange={(e) => setCycles(Math.max(1, +e.target.value))} 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
              min="1"
            />
          </div>
        </div>
        <div className="flex gap-4 mt-6">
          <button 
            onClick={handleSave} 
            className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
          >
            Save
          </button>
          <button 
            onClick={onClose} 
            className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const Sessions = () => {
  const { activeSession } = useStudyStore();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Study Sessions</h1>
          <p className="text-gray-500 mt-1">Track your focus time and build consistency.</p>
        </div>
        <button 
          onClick={() => setShowSettings(true)} 
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
          title="Pomodoro Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {activeSession ? (activeSession.isPomodoro ? <PomodoroActiveSession /> : <ActiveSession />) : <NewSessionForm />}
      
      <SessionHistory />
      
      <PomodoroSettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};

export default Sessions;
