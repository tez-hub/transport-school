
import React from 'react';
import { GraduationCap, Award, BookOpen, Clock, Calendar, CheckCircle2 } from 'lucide-react';

const StudentDashboard: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-black text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center gap-8 border border-gray-800 relative overflow-hidden">
        <div className="relative z-10 p-6 bg-blue-600 rounded-2xl shadow-lg">
          <GraduationCap size={48} className="text-white" />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-2">Welcome Back, Student!</h2>
          <p className="text-gray-400 max-w-lg font-medium">
            You are currently ranked in the top 5% of the 10th Grade. Keep up the great work on your Calculus project!
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Overall GPA</p>
          <p className="text-3xl font-black text-blue-600">3.84</p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-4">
            <div className="bg-blue-600 h-full rounded-full" style={{ width: '96%' }}></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Attendance Rate</p>
          <p className="text-3xl font-black text-gray-900">98%</p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-4">
            <div className="bg-green-500 h-full rounded-full" style={{ width: '98%' }}></div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Assignments Due</p>
          <p className="text-3xl font-black text-red-600">3</p>
          <p className="text-[10px] text-gray-500 font-bold uppercase mt-4">Next: Physics Lab (2h)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <h3 className="font-bold flex items-center gap-2"><BookOpen size={18} className="text-blue-600" /> Active Classes</h3>
            <button className="text-xs font-bold text-blue-600 hover:underline">View All</button>
          </div>
          <div className="divide-y divide-gray-100">
             {[
               { name: "Advanced Calculus", teacher: "Dr. Carter", grade: "A", time: "08:30 AM" },
               { name: "Physics Lab", teacher: "Prof. Clark", grade: "A-", time: "10:15 AM" },
               { name: "Literature", teacher: "Ms. Garcia", grade: "B+", time: "01:00 PM" },
             ].map((cls, i) => (
               <div key={i} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                     {cls.grade}
                   </div>
                   <div>
                     <p className="font-bold text-gray-900">{cls.name}</p>
                     <p className="text-xs text-gray-500">{cls.teacher} • Starts at {cls.time}</p>
                   </div>
                 </div>
                 <button className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">Enter Room</button>
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
          <h3 className="font-bold mb-6 flex items-center gap-2"><Award size={18} className="text-yellow-500" /> Achievements</h3>
          <div className="space-y-6 flex-1">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center text-yellow-600 border border-yellow-100">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                   <p className="font-bold text-sm text-gray-900">Honor Roll</p>
                   <p className="text-[10px] text-gray-500">Term 2 • High GPA</p>
                </div>
             </div>
             <div className="flex items-center gap-4 opacity-50 grayscale">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 border border-gray-100">
                  <Clock size={24} />
                </div>
                <div>
                   <p className="font-bold text-sm text-gray-900">Perfect Month</p>
                   <p className="text-[10px] text-gray-500">Pending • 3 days left</p>
                </div>
             </div>
          </div>
          <div className="mt-8 p-4 bg-gray-900 rounded-xl text-white">
             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Upcoming Exam</p>
             <h4 className="font-bold text-sm">Calculus Final Exam</h4>
             <div className="flex items-center gap-2 mt-3 text-xs text-blue-400">
                <Calendar size={14} /> June 15th, 2024
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
