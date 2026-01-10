import React, { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, 
  Clock, CheckSquare, StickyNote, Trash2, GraduationCap, 
  AlertCircle, PartyPopper, MoreHorizontal
} from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const EventTypeIcon = ({ type, className }) => {
  switch (type) {
    case 'exam': return <AlertCircle className={className} />;
    case 'holiday': return <PartyPopper className={className} />;
    case 'note': return <StickyNote className={className} />;
    case 'task': return <CheckSquare className={className} />;
    case 'session': return <Clock className={className} />;
    default: return <StickyNote className={className} />;
  }
};

const EventModal = ({ date, isOpen, onClose }) => {
  const { events, tasks, sessions, subjects, addEvent, deleteEvent } = useStudyStore();
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventType, setNewEventType] = useState('note'); 

  if (!isOpen) return null;

  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const dateEvents = events.filter(e => e.date === dateStr);
  const dateTasks = tasks.filter(t => t.dueDate.startsWith(dateStr));
  const dateSessions = sessions.filter(s => s.date === dateStr);

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    addEvent({
      id: crypto.randomUUID(),
      date: dateStr,
      title: newEventTitle,
      type: newEventType,
    });
    setNewEventTitle('');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] w-full max-w-[70%] shadow-2xl border border-white/50 overflow-hidden flex flex-col max-h-[85vh] ring-1 ring-black/5">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-white text-2xl font-bold flex items-center gap-3">
              <CalendarIcon className="w-6 h-6 text-lime-300" />
              {date.getDate()}
            </h3>
            <p className="text-gray-300 font-medium tracking-wide">
              {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all backdrop-blur-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-hidden flex flex-col gap-6">
          
          {/* Add Form */}
          <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 ring-4 ring-gray-50/50 shrink-0">
            <form onSubmit={handleAddEvent} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Add new event..."
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 rounded-xl bg-transparent border-none focus:ring-0 outline-none text-sm font-medium"
                />
              </div>
              <select
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value)}
                className="px-2 py-2 bg-transparent border-none outline-none text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-indigo-600 transition-colors"
                style={{ direction: 'rtl' }}
              >
                <option value="note">Note</option>
                <option value="exam">Exam</option>
                <option value="holiday">Holiday</option>
              </select>
              <button
                type="submit"
                disabled={!newEventTitle.trim()}
                className="m-1 p-2 bg-gray-900 text-lime-300 rounded-xl hover:bg-black disabled:bg-gray-100 disabled:text-gray-400 transition-all shadow-lg shadow-gray-200"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>
          </div>

          <div className="grid grid-cols-3 gap-4 flex-1 overflow-hidden min-h-0">
            {/* Custom Events Column */}
            <div className="flex flex-col gap-3 h-full overflow-y-auto pr-1 scrollbar-none">
              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 shrink-0 sticky top-0 p-1 z-10">
                Events
              </h4>
              <div className="flex-1 pb-2">
                {dateEvents.length > 0 ? (
                  <div className="space-y-3">
                    {dateEvents.map(event => (
                      <div key={event.id} className="flex flex-col p-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100/50 hover:shadow-md transition-all group relative">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-inner shrink-0 ${
                            event.type === 'exam' ? 'bg-red-100 text-red-600' : 
                            event.type === 'holiday' ? 'bg-green-100 text-green-600' : 
                            'bg-amber-100 text-amber-600'
                          }`}>
                            <EventTypeIcon type={event.type} className="w-4 h-4" />
                          </div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{event.type}</p>
                        </div>
                        <p className="font-bold text-gray-800 text-sm leading-tight">{event.title}</p>
                        
                        <button 
                          onClick={() => deleteEvent(event.id)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1.5 hover:bg-white rounded-full shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 italic text-center py-4 border border-dashed border-gray-200 rounded-2xl">
                    No events
                  </div>
                )}
              </div>
            </div>

            {/* Tasks Column */}
            <div className="flex flex-col gap-3 h-full overflow-y-auto pr-1 scrollbar-thin">
              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 shrink-0 sticky top-0 p-1 z-10">
                Tasks
              </h4>
              <div className="flex-1 pb-2">
                {dateTasks.length > 0 ? (
                  <div className="space-y-3">
                    {dateTasks.map(task => {
                      const subject = subjects.find(s => s.id === task.subjectId);
                      return (
                        <div key={task.id} className="relative overflow-hidden flex flex-col p-3 rounded-2xl bg-white shadow-sm border border-gray-100 group hover:border-indigo-200 transition-all">
                          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: subject?.color || '#ccc' }} />
                          <div className="flex items-center justify-between mb-2 pl-2">
                             <span className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full font-medium truncate max-w-[80px]">{subject?.name}</span>
                              {task.priority === 'high' && (
                                <span className="text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold uppercase">High</span>
                              )}
                          </div>
                          <p className="font-bold text-gray-800 text-xs pl-2 mb-1">{task.title}</p>
                          <CheckSquare className="w-4 h-4 text-gray-300 group-hover:text-indigo-500 transition-colors absolute bottom-3 right-3" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 italic text-center py-4 border border-dashed border-gray-200 rounded-2xl">
                    No tasks
                  </div>
                )}
              </div>
            </div>

            {/* Sessions Column */}
            <div className="flex flex-col gap-3 h-full overflow-y-auto pr-1 scrollbar-none">
              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 shrink-0 sticky top-0 p-1 z-10">
                Sessions
              </h4>
              <div className="flex-1 pb-2">
                {dateSessions.length > 0 ? (
                  <div className="space-y-3">
                    {dateSessions.map(session => (
                      <div key={session.id} className="flex flex-col p-3 rounded-2xl bg-white shadow-sm border border-gray-100 group hover:border-green-200 transition-all relative">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center font-bold text-[10px] shadow-inner">
                            {session.duration}m
                          </div>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Done</p>
                        </div>
                        <p className="font-bold text-gray-800 text-xs leading-tight">{subjects.find(s => s.id === session.subjectId)?.name}</p>
                        <Clock className="w-4 h-4 text-gray-300 group-hover:text-green-500 transition-colors absolute bottom-3 right-3" />
                      </div>
                    ))}
                  </div>
                 ) : (
                  <div className="text-xs text-gray-400 italic text-center py-4 border border-dashed border-gray-200 rounded-2xl">
                    No sessions
                  </div>
                )}
              </div>
            </div>

            {dateEvents.length === 0 && dateTasks.length === 0 && dateSessions.length === 0 && (
              <div className="col-span-3 flex flex-col items-center justify-center py-12 text-gray-300 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200 mt-4 h-full">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm">
                  <CalendarIcon className="w-8 h-8 text-gray-300" />
                </div>
                <p className="font-medium text-sm">No plans for this day</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Calendar = () => {
  const { tasks, sessions, events, subjects } = useStudyStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [view, setView] = useState('month'); // 'month' | 'week' | 'day'

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prev = () => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() - 1);
    if (view === 'week') d.setDate(d.getDate() - 7);
    if (view === 'day') d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  const next = () => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() + 1);
    if (view === 'week') d.setDate(d.getDate() + 7);
    if (view === 'day') d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };
  
  const goToToday = () => setCurrentDate(new Date());

  const getDayItems = (date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dayEvents = events.filter(e => e.date === dateStr).map(e => ({ ...e, _type: 'event' }));
    const dayTasks = tasks.filter(t => t.dueDate.startsWith(dateStr)).map(t => ({ ...t, _type: 'task' }));
    const daySessions = sessions.filter(s => s.date === dateStr).map(s => ({ ...s, _type: 'session' }));
    return [...dayEvents, ...dayTasks, ...daySessions];
  };

  // Helper helper to generate item classes with hover recovery
  const getItemClasses = (item, isPast) => {
    // Base vibrant classes
    let vibrant = '';
    if (item._type === 'event') {
        vibrant = item.type === 'exam' 
            ? 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-rose-200/50'
            : 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-orange-200/50';
    } else if (item._type === 'task') {
        vibrant = 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-indigo-200/50';
    } else { // session
        vibrant = 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-emerald-200/50';
    }

    if (!isPast) return vibrant;

    // Past classes with group-hover recovery
    let hoverVibrant = '';
    if (item._type === 'event') {
         hoverVibrant = item.type === 'exam'
            ? 'group-hover:bg-gradient-to-r group-hover:from-rose-500 group-hover:to-red-500 group-hover:text-white group-hover:shadow-rose-200/50'
            : 'group-hover:bg-gradient-to-r group-hover:from-amber-400 group-hover:to-orange-500 group-hover:text-white group-hover:shadow-orange-200/50';
    } else if (item._type === 'task') {
        hoverVibrant = 'group-hover:bg-gradient-to-r group-hover:from-indigo-500 group-hover:to-violet-600 group-hover:text-white group-hover:shadow-indigo-200/50';
    } else {
        hoverVibrant = 'group-hover:bg-gradient-to-r group-hover:from-emerald-400 group-hover:to-teal-500 group-hover:text-white group-hover:shadow-emerald-200/50';
    }

    return `bg-gray-200 text-gray-500 border-gray-300 shadow-none ${hoverVibrant} transition-all`;
  };

  // Grid Generators
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const renderMonthView = () => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const totalCells = [...blanks, ...days];

    return (
      <div className="flex-1 grid grid-cols-7 grid-rows-6 gap-3 gap-y-16 p-6 overflow-y-auto">
        {totalCells.map((day, index) => {
          if (!day) return <div key={index} className="rounded-3xl" />;
          
          const date = new Date(year, month, day);
          const items = getDayItems(date);
          const isToday = new Date().toDateString() === date.toDateString();
          const isPast = date < today;

          return (
            <div 
              key={index} 
              onClick={() => setSelectedDate(date)}
              className={`
                relative h-full min-h-[90px] p-2 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col gap-1.5 group
                ${isToday 
                  ? 'bg-white/90 border-indigo-300 shadow-xl shadow-indigo-100/50 ring-2 ring-indigo-500/20 z-10 scale-[1.01] hover:z-30' 
                  : isPast
                    ? 'bg-gray-50/50 border-gray-100 opacity-75 grayscale-[0.3] hover:bg-white hover:border-indigo-200 hover:opacity-100 hover:grayscale-0 hover:shadow-lg hover:z-20'
                    : 'bg-white/40 border-indigo-100 shadow hover:bg-white/80 hover:scale-[1.01] hover:shadow-lg hover:shadow-gray-200/50 hover:border-white/80 hover:z-20'
                }
              `}
            >
              <div className="flex justify-between items-start">
                <span className={`
                  w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold transition-all duration-300
                  ${isToday 
                    ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-300/50' 
                    : 'text-gray-600 group-hover:bg-white group-hover:text-gray-900 group-hover:shadow-sm'
                  }
                `}>
                  {day}
                </span>
                {items.length > 0 && (
                   <div className="h-1.5 w-1.5 rounded-full bg-indigo-400/50 group-hover:bg-indigo-500 transition-colors mt-2 mr-1" />
                )}
              </div>

              {(() => {
                let cols = 1;
                let maxItems = 3;
                if (items.length > 2) { cols = 2; maxItems = 6; }
                if (items.length > 4) { cols = 3; maxItems = 9; }

                return (
                  <div className={`flex-1 grid grid-cols-${cols} gap-1 overflow-hidden w-full content-start`}>
                    {items.slice(0, maxItems).map((item, i) => (
                      <div 
                        key={i} 
                        title={isPast ? `Past event — ${date.toLocaleDateString()}` : item.title}
                        className={`
                        text-[8px] px-1.5 py-1 rounded-full font-bold truncate shadow-sm flex items-center gap-1 transition-transform hover:scale-[1.05] border border-white/20 justify-center
                        ${getItemClasses(item, isPast)}
                      `}>
                        <span className="truncate">{item.title || `${item.duration}m`}</span>
                      </div>
                    ))}
                    {items.length > maxItems && (
                      <div className={`text-[9px] font-bold text-gray-400 pl-1 mt-auto flex items-center gap-1 col-span-${cols}`}>
                        <div className="w-1 h-1 rounded-full bg-gray-300" />
                        +{items.length - maxItems} more
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    // Basic Week View Logic
    const curr = new Date(currentDate);
    // Find start of week (Sun)
    const first = curr.getDate() - curr.getDay(); 
    const weekDays = Array.from({length: 7}, (_, i) => {
        const d = new Date(curr);
        d.setDate(first + i);
        return d;
    });

    return (
      <div className="flex-1 grid grid-cols-7 gap-2 p-4 h-full overflow-hidden">
        {weekDays.map((date, i) => {
          const items = getDayItems(date);
          const isToday = new Date().toDateString() === date.toDateString();
          const isPast = date < today;
          
          return (
            <div key={i} className={`
              flex flex-col h-full rounded-3xl border overflow-hidden
              ${isToday 
                ? 'bg-white/60 border-indigo-200' 
                : isPast
                  ? 'bg-gray-50/50 border-gray-100 opacity-80 hover:bg-white hover:border-indigo-200 hover:opacity-100 hover:shadow-lg'
                  : 'bg-white/30 border-white/40'
              }
            `}>
              <div className={`p-3 text-center border-b ${isToday ? 'border-indigo-100' : isPast ? 'border-gray-100' : 'border-white/20'}`}>
                <div className="text-xs font-bold text-gray-500 uppercase mb-1">{DAYS[date.getDay()]}</div>
                <div className={`
                    w-10 h-10 mx-auto flex items-center justify-center rounded-full text-xl font-bold
                    ${isToday ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-700'}
                `}>
                  {date.getDate()}
                </div>
              </div>
              <div className="flex-1 p-2 space-y-2 overflow-y-auto custom-scrollbar">
                {items.map((item, idx) => (
                  <div key={idx} onClick={() => setSelectedDate(date)} className={`
                    p-3 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group
                    ${isPast ? 'bg-gray-50 opacity-75 hover:bg-white hover:opacity-100' : 'bg-white'}
                  `}>
                    <p className={`font-bold text-xs mb-1 line-clamp-2 transition-colors ${isPast ? 'text-gray-500 group-hover:text-gray-800' : 'text-gray-800'}`}>{item.title || 'Study Session'}</p>
                    <div className="flex items-center justify-between">
                       <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider transition-colors
                         ${isPast 
                            ? `bg-gray-200 text-gray-500 
                               ${item._type === 'event' ? 'group-hover:bg-amber-100 group-hover:text-amber-700' : 
                                 item._type === 'task' ? 'group-hover:bg-indigo-100 group-hover:text-indigo-700' : 
                                 'group-hover:bg-emerald-100 group-hover:text-emerald-700'}`
                            : item._type === 'event' ? 'bg-amber-100 text-amber-700' : 
                              item._type === 'task' ? 'bg-indigo-100 text-indigo-700' : 
                              'bg-emerald-100 text-emerald-700'}
                       `}>
                         {item._type === 'event' ? item.type : item._type}
                       </span>
                    </div>
                  </div>
                ))}
                
                {items.length === 0 && (
                  <div className="h-full flex items-center justify-center">
                     <Plus className="w-6 h-6 text-gray-300 opacity-50" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col rounded-[2.5rem] bg-linear-to-br from-[#d3f7bb] via-[#E8EFFC] to-[#F5F3FF] shadow-xl ring-1 ring-black/5 overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-6 pb-2">
        <div className="flex items-center gap-6">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
             {MONTHS[month]} <span className="text-gray-400 font-medium">{year}</span>
          </h1>
          <div className="flex items-center gap-1 bg-white/50 p-1 rounded-full border border-white/60 shadow-sm backdrop-blur-sm">
            <button onClick={prev} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={goToToday} className="px-3 py-1 text-xs font-bold text-gray-700 hover:bg-white rounded-full transition-all">
              Today
            </button>
            <button onClick={next} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition-all">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* View Toggles */}
        <div className="flex bg-gray-200/50 p-1 rounded-2xl backdrop-blur-sm">
           {['month', 'week'].map((v) => (
             <button
               key={v}
               onClick={() => setView(v)}
               className={`
                 px-6 py-2 rounded-xl text-sm font-bold capitalize transition-all duration-300
                 ${view === v 
                   ? 'bg-white text-gray-900 shadow-md shadow-gray-200/50' 
                   : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}
               `}
             >
               {v}
             </button>
           ))}
        </div>
      </div>

      {/* Days Header (Only for Month View) */}
      {view === 'month' && (
        <div className="grid grid-cols-7 px-4 py-2 border-b border-white/50">
          {DAYS.map(day => (
            <div key={day} className="text-center text-xs font-bold text-gray-400 uppercase tracking-widest">
              {day}
            </div>
          ))}
        </div>
      )}

      {/* Views */}
      {view === 'month' ? renderMonthView() : renderWeekView()}

      {selectedDate && (
        <EventModal 
          date={selectedDate} 
          isOpen={true} 
          onClose={() => setSelectedDate(null)} 
        />
      )}
    </div>
  );
};

export default Calendar;

