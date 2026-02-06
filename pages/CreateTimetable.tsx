
import React, { useState, useEffect } from 'react';
import { 
  Trash2, 
  Save, 
  Clock, 
  User, 
  MapPin,
  CheckCircle2,
  Plus,
  Zap,
  CalendarDays
} from 'lucide-react';
import { MOCK_TEACHERS } from '../constants';

interface TimetableSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  teacher: string;
  room: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const CreateTimetable: React.FC = () => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [activeDay, setActiveDay] = useState<string>(DAYS[0]);
  
  // Local state for the sessions being edited for the active day
  const [daySessions, setDaySessions] = useState<Omit<TimetableSlot, 'day'>[]>([]);
  const [saveStatus, setSaveStatus] = useState<boolean>(false);

  // Sync daySessions when activeDay changes or when slots are updated externally
  useEffect(() => {
    const existingForDay = slots
      .filter(s => s.day === activeDay)
      .map(({ day, ...rest }) => rest);
    
    // If no sessions exist for the day, start with one empty one to guide the user
    if (existingForDay.length === 0) {
      setDaySessions([{
        id: Math.random().toString(36).substr(2, 9),
        startTime: '08:00',
        endTime: '09:30',
        subject: '',
        teacher: MOCK_TEACHERS[0].name,
        room: ''
      }]);
    } else {
      setDaySessions(existingForDay);
    }
  }, [activeDay, slots]);

  const addSessionToPlanner = () => {
    const lastSession = daySessions[daySessions.length - 1];
    let nextStart = '08:00';
    let nextEnd = '09:30';

    if (lastSession && lastSession.endTime) {
      nextStart = lastSession.endTime;
      // Default to 90 mins later
      const [hours, mins] = nextStart.split(':').map(Number);
      const endTotalMins = (hours * 60) + mins + 90;
      const endH = Math.floor(endTotalMins / 60) % 24;
      const endM = endTotalMins % 60;
      nextEnd = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    }

    setDaySessions([...daySessions, {
      id: Math.random().toString(36).substr(2, 9),
      startTime: nextStart,
      endTime: nextEnd,
      subject: '',
      teacher: MOCK_TEACHERS[0].name,
      room: ''
    }]);
  };

  const updateSessionField = (id: string, field: keyof Omit<TimetableSlot, 'day'>, value: string) => {
    setDaySessions(daySessions.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const removeSessionFromPlanner = (id: string) => {
    setDaySessions(daySessions.filter(s => s.id !== id));
  };

  const applyDaySchedule = () => {
    // Filter out sessions without subjects before applying
    const validSessions = daySessions.filter(s => s.subject.trim() !== '');
    
    // Remove old slots for this day first
    const otherDaysSlots = slots.filter(s => s.day !== activeDay);
    
    // Map the daySessions to TimetableSlot format
    const newDaySlots: TimetableSlot[] = validSessions.map(s => ({
      ...s,
      day: activeDay
    }));

    setSlots([...otherDaysSlots, ...newDaySlots]);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  const handleFinalize = () => {
    // In a real app, this would hit an API
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 3000);
  };

  const clearPlanner = () => {
    setDaySessions([]);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
             <CalendarDays className="text-blue-600" />
             Timetable Architect
          </h2>
          <p className="text-gray-500">Construct custom class schedules with dynamic time tracking.</p>
        </div>
        <div className="flex gap-3">
          {saveStatus && (
            <div className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-4 py-2 rounded-lg transition-opacity duration-500">
              <CheckCircle2 size={18} />
              Schedule Updated
            </div>
          )}
          <button 
            onClick={handleFinalize}
            className="flex items-center gap-2 px-6 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
          >
            <Save size={18} /> Finalize Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Dynamic Daily Planner */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[600px]">
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between sticky top-0 z-10">
              
              <div className="flex gap-1 overflow-x-auto">
                {DAYS.map(day => (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      activeDay === day 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {day.substring(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm text-gray-500">Planning for <span className="font-bold text-gray-900">{activeDay}</span></p>
                </div>
                <button 
                  onClick={clearPlanner}
                  className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-4">
                {daySessions.map((session, index) => (
                  <div key={session.id} className="p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-blue-300 transition-all space-y-4 relative group">
                    <button 
                      onClick={() => removeSessionFromPlanner(session.id)}
                      className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <Clock size={10} /> Start Time
                        </label>
                        <input 
                          type="time"
                          value={session.startTime}
                          onChange={(e) => updateSessionField(session.id, 'startTime', e.target.value)}
                          className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <Clock size={10} /> End Time
                        </label>
                        <input 
                          type="time"
                          value={session.endTime}
                          onChange={(e) => updateSessionField(session.id, 'endTime', e.target.value)}
                          className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject Name</label>
                      <input 
                        type="text"
                        placeholder="e.g. Mathematics"
                        value={session.subject}
                        onChange={(e) => updateSessionField(session.id, 'subject', e.target.value)}
                        className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <User size={10} /> Instructor
                        </label>
                        <select 
                          value={session.teacher}
                          onChange={(e) => updateSessionField(session.id, 'teacher', e.target.value)}
                          className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
                        >
                          {MOCK_TEACHERS.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <MapPin size={10} /> Room
                        </label>
                        <input 
                          type="text"
                          placeholder="e.g. 101-B"
                          value={session.room}
                          onChange={(e) => updateSessionField(session.id, 'room', e.target.value)}
                          className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                <button 
                  onClick={addSessionToPlanner}
                  className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center gap-2 text-gray-400 font-bold hover:border-blue-400 hover:text-blue-600 transition-all group"
                >
                  <Plus size={20} className="group-hover:scale-110 transition-transform" />
                  Add Another Session
                </button>
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 sticky bottom-0">
              <button 
                onClick={applyDaySchedule}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-100 active:scale-[0.98]"
              >
                Apply to Weekly Schedule
              </button>
            </div>
          </div>
        </div>

        {/* Weekly View (Visualizer) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[700px]">
            <div className="bg-gray-50 p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Weekly Overview</h3>
                <p className="text-xs text-gray-500 font-medium">Visualization of all applied lessons</p>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm"></span>
                  Allocated Session
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-x-auto">
              <div className="min-w-[800px] p-6 h-full bg-gray-50/30">
                <div className="grid grid-cols-5 gap-6 h-full">
                  {DAYS.map(day => {
                    const daySlots = slots
                      .filter(s => s.day === day)
                      .sort((a, b) => a.startTime.localeCompare(b.startTime));

                    return (
                      <div key={day} className="flex flex-col gap-4">
                        <div className={`text-center font-bold text-sm py-3 rounded-xl shadow-sm transition-all border-2 ${
                          activeDay === day 
                            ? 'bg-blue-600 border-blue-600 text-white scale-105' 
                            : 'bg-white border-white text-gray-900'
                        }`}>
                          {day}
                        </div>
                        
                        <div className="flex-1 space-y-4">
                          {daySlots.length > 0 ? (
                            daySlots.map(slot => (
                              <div key={slot.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all hover:border-blue-100 group">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter bg-blue-50 px-2 py-0.5 rounded">
                                    {slot.startTime} - {slot.endTime}
                                  </span>
                                </div>
                                <h4 className="text-sm font-bold text-gray-900 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                                  {slot.subject}
                                </h4>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-[9px] font-bold text-gray-400">
                                    <User size={10} className="text-gray-300" />
                                    {slot.teacher}
                                  </div>
                                  <div className="flex items-center gap-2 text-[9px] font-bold text-gray-400">
                                    <MapPin size={10} className="text-gray-300" />
                                    Room {slot.room}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-100 rounded-2xl text-gray-300">
                              <Clock size={32} className="mb-2 opacity-20" />
                              <span className="text-[10px] font-bold uppercase tracking-widest">No Sessions</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3 text-[11px] text-gray-500 font-medium italic">
                <Info size={14} className="text-blue-500" />
                Applied changes for {activeDay} will overwrite previous entries for that day.
              </div>
              <div className="text-[11px] font-bold text-gray-400">
                Total Sessions: {slots.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Info: React.FC<{ size: number, className: string }> = ({ size, className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
  </svg>
);

export default CreateTimetable;
