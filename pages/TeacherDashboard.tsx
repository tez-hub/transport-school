
import React, { useState, useEffect } from 'react';
import {
  Users,
  ClipboardCheck,
  Award,
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { teacherService, TeacherDashboardStats } from '../services/teacherService';

const TeacherDashboard: React.FC = () => {
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await teacherService.getDashboardStats();
      setStats(data);
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold">Synchronizing Faculty Data...</p>
        </div>
      </div>
    );
  }

  const isRestricted = stats?.accessControl.isWeekend || !stats?.accessControl.isClockedIn;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Faculty Hub</h2>
          <p className="text-gray-500">
            {isRestricted
              ? `Limited Access Mode • ${stats?.accessControl.isWeekend ? 'Weekend' : 'Not Clocked In'}`
              : `Welcome back, ${stats?.teacherName}. Here's your schedule for today.`}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold border border-blue-100">
          <Clock size={16} /> {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Term 1
        </div>
      </div>

      {isRestricted ? (
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-amber-50 border-4 border-black p-6 rounded-[2rem] shadow-[8px_8px_0_0_#000]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-700 shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-black">Portal is Currently Locked</h3>
                <p className="text-gray-700 font-bold mt-1">
                  Sensitive features (Attendance, Grades, Student Data) are only accessible during school hours after you have been clocked in by an Administrator.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2 text-black">
                <Calendar size={18} className="text-blue-600" /> My Schedule
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {stats?.todaySessions && stats.todaySessions.length > 0 ? (
                stats.todaySessions.map((session, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border bg-gray-50 border-gray-100">
                    <div className="text-center w-20 border-r border-gray-200 pr-4">
                      <p className="text-xs font-bold text-gray-500">{session.startTime}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{session.subject}</h4>
                      <p className="text-xs text-gray-500">Grade {session.classLevel} {session.stream} • {session.startTime} - {session.endTime}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400 text-sm italic">No scheduled sessions for today.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/mark-attendance" className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:border-blue-600 transition-all group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <ClipboardCheck size={24} />
              </div>
              <h3 className="font-bold text-gray-900">Daily Attendance</h3>
              <p className="text-sm text-gray-500 mt-1">Mark attendance for Grade {stats?.assignedClass.level} {stats?.assignedClass.stream}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-blue-600">
                GO TO REGISTER <ArrowRight size={14} />
              </div>
            </Link>

            <Link
              to={stats?.accessControl.canAddResults ? "/manage-results" : "#"}
              className={`bg-white p-6 rounded-2xl border border-gray-200 shadow-sm transition-all group relative overflow-hidden ${stats?.accessControl.canAddResults ? 'hover:border-blue-600' : 'opacity-75 cursor-not-allowed grayscale'
                }`}
              onClick={(e) => {
                if (!stats?.accessControl.canAddResults) e.preventDefault();
              }}
            >
              {!stats?.accessControl.canAddResults && (
                <div className="absolute top-4 right-4 text-red-600 flex items-center gap-1 bg-red-50 px-2 py-1 rounded-md border border-red-100 animate-pulse">
                  <Lock size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Locked</span>
                </div>
              )}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${stats?.accessControl.canAddResults ? 'bg-black text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                <Award size={24} />
              </div>
              <h3 className="font-bold text-gray-900">Result Management</h3>
              <p className="text-sm text-gray-500 mt-1">
                {stats?.accessControl.canAddResults
                  ? "Upload and edit class performance"
                  : "Results entry is currently closed by Administration"}
              </p>
              <div className={`mt-4 flex items-center gap-1 text-xs font-bold ${stats?.accessControl.canAddResults ? 'text-blue-600' : 'text-gray-400'
                }`}>
                {stats?.accessControl.canAddResults ? 'MANAGE GRADES' : 'TEMPORARILY DISABLED'} <ArrowRight size={14} />
              </div>
            </Link>

            <Link to="/students" className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:border-blue-600 transition-all group">
              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Users size={24} />
              </div>
              <h3 className="font-bold text-gray-900">Student Directory</h3>
              <p className="text-sm text-gray-500 mt-1">View {stats?.studentCount} active student profiles</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-bold text-blue-600">
                VIEW CLASS LIST <ArrowRight size={14} />
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Calendar size={18} className="text-blue-600" /> Today's Sessions
                </h3>
                <Link to="/create-timetable" className="text-xs font-bold text-blue-600 hover:underline">Full Timetable</Link>
              </div>
              <div className="p-6 space-y-4">
                {stats?.todaySessions && stats.todaySessions.length > 0 ? (
                  stats.todaySessions.map((session, idx) => (
                    <div key={idx} className={`flex items-center gap-4 p-4 rounded-xl border ${idx === 0 ? 'bg-blue-50/50 border-blue-100' : 'bg-gray-50 border-gray-100'}`}>
                      <div className="text-center w-20 border-r border-gray-200 pr-4">
                        {idx === 0 && <p className="text-[10px] font-black text-blue-600 uppercase">Now</p>}
                        <p className="text-xs font-bold text-gray-500">{session.startTime}</p>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{session.subject}</h4>
                        <p className="text-xs text-gray-500">Grade {session.classLevel} {session.stream} • {session.startTime} - {session.endTime}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400 text-sm">No more scheduled sessions for today.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-black text-white p-6 rounded-2xl shadow-xl flex flex-col justify-between border border-gray-800">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="text-blue-500" size={20} />
                  <h3 className="font-bold">Performance Snapshot</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Avg Class GPA</span>
                      <span className="font-bold">{stats?.performance.avgGPA || 'N/A'}</span>
                    </div>
                    <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${stats?.performance.avgGPA ? (stats.performance.avgGPA / 4) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Attendance Today</span>
                      <span className="font-bold">{stats?.performance.attendanceToday}%</span>
                    </div>
                    <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500" style={{ width: `${stats?.performance.attendanceToday}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
              <button className="mt-8 w-full py-3 bg-gray-900 text-white border border-gray-800 rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors">
                Generate Weekly Report
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TeacherDashboard;
