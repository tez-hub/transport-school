
import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { Award, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { teacherService } from '../services/teacherService';
import { authService } from '../services/authService';
import { adminService } from '../services/adminService';
import { Lock } from 'lucide-react';

const ManageResults: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [canAddResults, setCanAddResults] = useState(true);
  const [subject, setSubject] = useState('Mathematics');
  const [examType, setExamType] = useState('Final Exam');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [expectations, setExpectations] = useState<Record<string, string>>({});
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    const fetchStudents = async () => {
      if (currentUser?._id) {
        try {
          const [studentData, settings] = await Promise.all([
            teacherService.getStudents(currentUser._id),
            adminService.getSettings()
          ]);

          setStudents(studentData);
          setCanAddResults(settings?.canAddResults ?? true);

          // Initialize scores, expectations and remarks
          const initialScores: Record<string, number> = {};
          const initialExpectations: Record<string, string> = {};
          const initialRemarks: Record<string, string> = {};
          studentData.forEach(s => {
            initialScores[s.id] = 0;
            initialExpectations[s.id] = 'ME'; // Default to Meeting Expectation
            initialRemarks[s.id] = '';
          });
          setScores(initialScores);
          setExpectations(initialExpectations);
          setRemarks(initialRemarks);
        } catch (error) {
          console.error("Failed to fetch data:", error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchStudents();
  }, [currentUser?._id]);

  const handleSave = async () => {
    if (!currentUser?._id) return;

    setSaving(true);
    const resultData = students.map(student => ({
      studentId: student.id,
      score: scores[student.id] || 0,
      expectation: expectations[student.id] || 'ME',
      remarks: remarks[student.id] || ''
    }));

    const success = await teacherService.saveBulkResults({
      term: 1, // Defaulting to Term 1 for now, or could fetch from settings
      academicYear: new Date().getFullYear(),
      classLevel: (students[0] as any)?.classLevel || 0,
      examType,
      subject,
      data: resultData
    });

    if (success) {
      alert('Results uploaded successfully!');
      navigate('/portal');
    } else {
      alert('Failed to upload results. Please try again.');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Loading class roster...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 font-bold transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="flex flex-col">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Assessment Management</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[10px] font-black uppercase tracking-widest border border-blue-100">{subject}</span>
            <span className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded-md text-[10px] font-black uppercase tracking-widest border border-gray-100">{examType}</span>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !canAddResults}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-lg disabled:opacity-50 active:scale-95 ${canAddResults ? 'bg-black hover:bg-gray-800 text-white' : 'bg-gray-400 text-gray-100 cursor-not-allowed'
            }`}
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : (!canAddResults ? <Lock size={18} /> : <Save size={18} />)}
          {saving ? 'Publishing...' : (!canAddResults ? 'Temporarily Locked' : 'Publish Results')}
        </button>
      </div>

      {!canAddResults && (
        <div className="bg-amber-50 border-2 border-amber-200 p-4 rounded-xl flex items-center gap-3 text-amber-800 animate-in slide-in-from-top-4 duration-500">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
            <Lock size={20} />
          </div>
          <div>
            <p className="font-black text-sm uppercase tracking-tight">Results Entry Suspended</p>
            <p className="text-xs font-bold opacity-80">Administration has temporarily closed the results portal. You can view/draft results but publishing is disabled.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Exam Subject</label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none"
          >
            <option>Mathematics</option>
            <option>Advanced Calculus</option>
            <option>Algebra</option>
            <option>Statistics</option>
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Biology</option>
            <option>English</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Assessment Type</label>
          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none"
          >
            <option value="Opening Exam">Opening Exam</option>
            <option value="Mid-Term">Mid-Term</option>
            <option value="Final Exam">Final Exam</option>
            <option value="Assignment">Assignment</option>
            <option value="Project">Project / Practical</option>
            <option value="Continuous Assessment">Continuous Assessment (CAT)</option>
          </select>
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Exam Date</label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Grade</th>
              <th className="px-6 py-4">Score (Max 100)</th>
              <th className="px-6 py-4">Expectation</th>
              <th className="px-6 py-4">Teacher Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-xs uppercase">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 leading-none mb-1">{student.name}</p>
                      <p className="text-[10px] text-gray-500 font-medium uppercase tracking-tighter">ID: {student.id.slice(-6)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs text-gray-500 font-bold uppercase">{student.grade}</td>
                <td className="px-6 py-4">
                  <input
                    type="number"
                    max="100"
                    min="0"
                    value={scores[student.id]}
                    onChange={(e) => setScores({ ...scores, [student.id]: parseInt(e.target.value) || 0 })}
                    className="w-24 p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </td>
                <td className="px-6 py-4">
                  <select
                    value={expectations[student.id]}
                    onChange={(e) => setExpectations({ ...expectations, [student.id]: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-600 outline-none"
                  >
                    <option value="EE">EE - Exceeding Expectations</option>
                    <option value="ME">ME - Meeting Expectations</option>
                    <option value="AE">AE - Approaching Expectations</option>
                    <option value="BE">BE - Below Expectations</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <input
                    type="text"
                    placeholder="e.g. Excellent progress"
                    value={remarks[student.id]}
                    onChange={(e) => setRemarks({ ...remarks, [student.id]: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageResults;
