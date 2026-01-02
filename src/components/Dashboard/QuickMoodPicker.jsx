import React, { useState } from 'react';
import { useStudyStore } from '../../store/useStudyStore';
import { 
  Sparkles, 
  Battery, 
  BatteryLow, 
  BatteryMedium, 
  BatteryFull,
  Zap,
  Moon,
  Sun,
  Cloud,
  X
} from 'lucide-react';

const QuickMoodPicker = ({ onClose, compact = true }) => {
  const { userState, setUserMood, setEnergyLevel, setWorkMode } = useStudyStore();
  const [showDetails, setShowDetails] = useState(!compact);

  const moods = [
    { value: 'tired', emoji: '😴', label: 'Tired', color: 'bg-gray-100 text-gray-700' },
    { value: 'neutral', emoji: '😐', label: 'Neutral', color: 'bg-blue-100 text-blue-700' },
    { value: 'focused', emoji: '😊', label: 'Focused', color: 'bg-green-100 text-green-700' },
    { value: 'energized', emoji: '🔥', label: 'Energized', color: 'bg-orange-100 text-orange-700' },
    { value: 'stressed', emoji: '😰', label: 'Stressed', color: 'bg-red-100 text-red-700' },
  ];

  const workModes = [
    { value: 'normal', icon: Sun, label: 'Normal', color: 'text-gray-600' },
    { value: 'deep-focus', icon: Zap, label: 'Deep Focus', color: 'text-purple-600' },
    { value: 'light-review', icon: Cloud, label: 'Light Review', color: 'text-blue-600' },
    { value: 'practice', icon: Sparkles, label: 'Practice', color: 'text-indigo-600' },
    { value: 'break', icon: Moon, label: 'Break Mode', color: 'text-amber-600' },
  ];

  const EnergyIcon = () => {
    if (userState.energy >= 4) return <BatteryFull className="w-5 h-5 text-green-600" />;
    if (userState.energy >= 3) return <BatteryMedium className="w-5 h-5 text-yellow-600" />;
    if (userState.energy >= 2) return <Battery className="w-5 h-5 text-orange-600" />;
    return <BatteryLow className="w-5 h-5 text-red-600" />;
  };

  if (compact) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="bg-white rounded-full p-4 shadow-2xl border border-gray-200 hover:scale-105 transition-all"
        >
          <span className="text-2xl">{moods.find(m => m.value === userState.mood)?.emoji || '😐'}</span>
        </button>

        {showDetails && (
          <div className="absolute bottom-full right-0 mb-4 bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 w-80 animate-in slide-in-from-bottom-4 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900">How are you feeling?</h3>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mood Selection */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {moods.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setUserMood(mood.value)}
                  className={`p-3 rounded-xl text-2xl transition-all hover:scale-110 ${
                    userState.mood === mood.value 
                      ? mood.color + ' ring-2 ring-offset-2 ring-current' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  title={mood.label}
                >
                  {mood.emoji}
                </button>
              ))}
            </div>

            {/* Energy Level */}
            <div className="mb-4">
              <label className="text-xs font-bold text-gray-600 mb-2 flex items-center gap-2">
                <EnergyIcon />
                Energy Level: {userState.energy}/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={userState.energy}
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            {/* Work Mode */}
            <div>
              <label className="text-xs font-bold text-gray-600 mb-2 block">Work Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {workModes.map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.value}
                      onClick={() => setWorkMode(mode.value)}
                      className={`p-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                        userState.workMode === mode.value
                          ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${userState.workMode === mode.value ? mode.color : ''}`} />
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full inline version
  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/50 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          How are you feeling?
        </h3>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2 mb-4">
        {moods.map((mood) => (
          <button
            key={mood.value}
            onClick={() => setUserMood(mood.value)}
            className={`p-3 rounded-xl text-3xl transition-all hover:scale-110 ${
              userState.mood === mood.value 
                ? mood.color + ' ring-2 ring-offset-2 ring-current' 
                : 'bg-gray-50 hover:bg-gray-100'
            }`}
            title={mood.label}
          >
            {mood.emoji}
          </button>
        ))}
      </div>

      <div className="mb-4">
        <label className="text-xs font-bold text-gray-600 mb-2 flex items-center gap-2">
          <EnergyIcon />
          Energy Level: {userState.energy}/5
        </label>
        <input
          type="range"
          min="1"
          max="5"
          value={userState.energy}
          onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
          className="w-full accent-indigo-600"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-gray-600 mb-2 block">Work Mode</label>
        <div className="grid grid-cols-2 gap-2">
          {workModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.value}
                onClick={() => setWorkMode(mode.value)}
                className={`p-3 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                  userState.workMode === mode.value
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${userState.workMode === mode.value ? mode.color : ''}`} />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuickMoodPicker;
