import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { authService } from '../services/authService';
import { teacherService } from '../services/teacherService';
import { Loader2, Save, ArrowLeft, Search, CheckCircle, XCircle, Clock, Calendar, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getGradeName } from '../constants';

const MarkAttendance: React.FC = () => {
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [academicYear] = useState(new Date().getFullYear());
  const [term] = useState(1);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);

  const currentUser = authService.getCurrentUser();

  const fetchClassStudents = async () => {
    if (!currentUser?._id) return;
    try {
      setLoading(true);
      setError(null);
      // Fetch students for this teacher
      const studentList = await teacherService.getStudents(currentUser._id);
      setStudents(studentList);

      const initialAttendance: Record<string, 'Present' | 'Absent' | 'Late'> = {};
      let markedCount = 0;

      studentList.forEach((s: any) => {
        const record = s.attendance?.find((r: any) =>
          new Date(r.date).toISOString().split('T')[0] === date &&
          r.term === term &&
          r.academicYear === academicYear
        );
        if (record) {
          initialAttendance[s.id] = record.status as any;
          markedCount++;
        } else {
          initialAttendance[s.id] = 'Present';
        }
      });

      setAttendance(initialAttendance);
      setIsAlreadyMarked(markedCount > 0);
    } catch (err) {
      console.error('Error fetching class students:', err);
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassStudents();
  }, [date, term, academicYear]);

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (getGradeName(s.classLevel || s.grade).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const setStatus = (id: string, status: 'Present' | 'Absent' | 'Late') => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const handleSave = async () => {
    if (!currentUser?._id) return;
    try {
      setSaving(true);
      const attendanceData = Object.entries(attendance).map(([studentId, status]) => ({
        studentId,
        status: status as string
      }));

      console.log('[DEBUG] Saving attendance:', attendanceData);

      const response = await fetch(`http://localhost:5000/api/attendance/bulk/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('user') || '{}').token}`
        },
        body: JSON.stringify({
          attendance: attendanceData,
          term,
          academicYear
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[DEBUG] Save failed with data:', errorData);
        throw new Error(errorData.message || 'Failed to save attendance');
      }

      alert(`Attendance for Term ${term} (${academicYear}) saved successfully!`);
      navigate('/portal');
    } catch (err: any) {
      console.error('Error saving attendance:', err);
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-gray-500 font-medium tracking-wide">Loading class register...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-bold transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Attendance Register</h2>
        <div className="flex gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-black focus:ring-2 focus:ring-blue-600 outline-none shadow-sm"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={saving || isAlreadyMarked}
            className="px-6 py-2 bg-black text-white rounded-xl text-sm font-black hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg shadow-gray-200 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : isAlreadyMarked ? 'Already Saved' : 'Save Attendance'}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search students in your class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div className="px-6 py-3 bg-blue-50 border border-blue-100 rounded-2xl">
          <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Current Term</p>
          <p className="text-sm font-black text-blue-600">Term {term}, {academicYear}</p>
        </div>
      </div>

      {isAlreadyMarked && (
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center gap-3 text-amber-600">
          <Clock size={20} />
          <p className="text-sm font-bold">Attendance for this date has already been saved and is locked.</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
          <AlertCircle size={20} />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-[2rem] border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-5">Student Name</th>
              <th className="px-8 py-5">Level & Stream</th>
              <th className="px-8 py-5 text-center">Status Selection</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredStudents.length > 0 ? (filteredStudents as any[]).map((student) => (
              <tr key={student.id} className="group hover:bg-blue-50/30 transition-all duration-200">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 font-black text-xs group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:rotate-6 shadow-sm">
                      {student.name.charAt(0)}
                    </div>
                    <span className="font-black text-gray-900 tracking-tight">{student.name}</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-gray-700">{getGradeName(student.classLevel || student.grade)}</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stream {student.stream}</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setStatus(student.id, 'Present')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[student.id] === 'Present'
                        ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-green-200 hover:text-green-600'
                        }`}
                    >
                      <CheckCircle size={14} /> Present
                    </button>
                    <button
                      onClick={() => setStatus(student.id, 'Absent')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[student.id] === 'Absent'
                        ? 'bg-red-600 text-white shadow-lg shadow-red-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-red-200 hover:text-red-600'
                        }`}
                    >
                      <XCircle size={14} /> Absent
                    </button>
                    <button
                      onClick={() => setStatus(student.id, 'Late')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[student.id] === 'Late'
                        ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-yellow-200 hover:text-yellow-600'
                        }`}
                    >
                      <Clock size={14} /> Late
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={3} className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center gap-2 opacity-40">
                    <Search size={40} />
                    <p className="font-bold">No students found for this class</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarkAttendance;
