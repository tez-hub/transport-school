import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { Loader2, Save, ArrowLeft, ShieldCheck, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StaffAttendance: React.FC = () => {
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [staff, setStaff] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [academicYear] = useState(new Date().getFullYear());
  const [term] = useState(1);
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAllStaff();
      setStaff(data);

      const initialAttendance: Record<string, 'Present' | 'Absent' | 'Late'> = {};
      let markedCount = 0;

      data.forEach((s: any) => {
        const record = s.attendance?.find((r: any) =>
          new Date(r.date).toISOString().split('T')[0] === date &&
          r.term === term &&
          r.academicYear === academicYear
        );
        if (record) {
          initialAttendance[s._id] = record.status as any;
          markedCount++;
        } else {
          initialAttendance[s._id] = 'Present';
        }
      });

      setAttendance(initialAttendance);
      setIsAlreadyMarked(markedCount > 0);
    } catch (err) {
      console.error('Error fetching staff:', err);
      setError('Failed to load staff records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [date, term, academicYear]);

  const setStatus = (id: string, status: 'Present' | 'Absent' | 'Late') => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await adminService.markStaffAttendance({
        date,
        attendance,
        term,
        academicYear
      });
      alert(`Staff attendance for Term ${term} (${academicYear}) documented successfully.`);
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
        <p className="text-gray-500 font-medium tracking-wide">Fetching faculty records...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-bold transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2 tracking-tight">
          <ShieldCheck className="text-blue-600" /> Faculty Attendance
        </h2>
        <div className="flex gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-black focus:ring-2 focus:ring-blue-600 outline-none shadow-sm"
          />
          <button
            onClick={handleSave}
            disabled={saving || isAlreadyMarked}
            className="px-6 py-2 bg-black text-white rounded-xl text-sm font-black hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg shadow-gray-200 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : isAlreadyMarked ? 'Already Logged' : 'Save Log'}
          </button>
        </div>
      </div>

      {isAlreadyMarked && (
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center gap-3 text-amber-600">
          <Clock size={20} />
          <p className="text-sm font-bold">Attendance for this date has already been documented and is locked.</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600">
          <AlertCircle size={20} />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      <div className="bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-100 flex items-center justify-between relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="relative">
          <h3 className="text-xl font-black mb-1">Administrative Verify</h3>
          <p className="text-sm text-blue-100 opacity-90 max-w-md">Verify faculty availability and punctuality for legal and operational records.</p>
        </div>
        <div className="flex gap-10 text-center relative">
          <div>
            <p className="text-[10px] font-black uppercase opacity-60 tracking-[0.2em]">Active Staff</p>
            <p className="text-3xl font-black">{staff.length}</p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase opacity-60 tracking-[0.2em]">Verified Present</p>
            <p className="text-3xl font-black">{Object.values(attendance).filter(v => v === 'Present').length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-5">Faculty Member</th>
              <th className="px-8 py-5">Role/Dept</th>
              <th className="px-8 py-5 text-center">Current Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {staff.map((member) => (
              <tr key={member._id} className="group hover:bg-blue-50/30 transition-all duration-200">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-gray-900 flex items-center justify-center text-white font-black text-xs shadow-md group-hover:scale-110 transition-transform">
                      {member.firstName?.charAt(0) || ''}{member.lastName?.charAt(0) || ''}
                    </div>
                    <div>
                      <p className="font-black text-gray-900 tracking-tight">{member.firstName} {member.lastName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-wider border border-blue-100">
                    {member.role === 'teacher' ? 'Faculty' : member.role}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setStatus(member._id, 'Present')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[member._id] === 'Present'
                        ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-green-200 hover:text-green-600'
                        }`}
                    >
                      <CheckCircle size={14} /> Present
                    </button>
                    <button
                      onClick={() => setStatus(member._id, 'Absent')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[member._id] === 'Absent'
                        ? 'bg-red-600 text-white shadow-lg shadow-red-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-red-200 hover:text-red-600'
                        }`}
                    >
                      <XCircle size={14} /> Absent
                    </button>
                    <button
                      onClick={() => setStatus(member._id, 'Late')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${attendance[member._id] === 'Late'
                        ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-100'
                        : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:border-yellow-200 hover:text-yellow-600'
                        }`}
                    >
                      <Clock size={14} /> Late
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffAttendance;
