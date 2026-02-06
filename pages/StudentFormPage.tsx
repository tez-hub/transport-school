
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Student } from '../types';
import { ArrowLeft, Save, X, User, Mail, GraduationCap, BarChart, FileText, Calendar, ShieldCheck, MessageSquare } from 'lucide-react';
import { adminService } from '../services/adminService';

interface StudentFormPageProps {
  students?: Student[];
  onSave: (student: Student) => void;
}

const StudentFormPage: React.FC<StudentFormPageProps> = ({ students, onSave }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState<any>({
    name: '',
    email: '',
    grade: '1', // Default to Grade 1
    status: 'Active',
    term: 1,
    gpa: 0.0,
    admissionNumber: '',
    dob: '',
    medicalReport: '',
    bloodGroup: '',
    allergies: ''
  });

  useEffect(() => {
    if (isEditMode && students) {
      const studentToEdit = students.find(s => s.id === id);
      if (studentToEdit) {
        setFormData({
          name: studentToEdit.name,
          email: studentToEdit.email,
          grade: (studentToEdit as any).classLevel?.toString() || '1',
          status: studentToEdit.status,
          term: (studentToEdit as any).term || 1,
          gpa: studentToEdit.gpa,
          admissionNumber: studentToEdit.admissionNumber || '',
          dob: studentToEdit.dob ? new Date(studentToEdit.dob).toISOString().split('T')[0] : '',
          medicalReport: studentToEdit.medicalReport || '',
          bloodGroup: studentToEdit.bloodGroup || '',
          allergies: studentToEdit.allergies || ''
        });
      }
    }
  }, [isEditMode, id, students]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const classLevel = parseInt(formData.grade);
      const payload = {
        ...formData,
        classLevel: isNaN(classLevel) ? 1 : classLevel,
        academicYear: new Date().getFullYear().toString()
      };

      if (isEditMode) {
        await adminService.updateStudent(id!, payload);
      } else {
        // Note: StudentFormPage currently doesn't handle parent registration
        // This is mostly used for quick edits. AdmissionPage handles full registration.
        await adminService.addStudent(payload);
      }

      onSave({ ...formData, id: id || '' } as any);
      navigate(isEditMode ? `/portal/students/${id}` : '/portal/students');
    } catch (err) {
      console.error(err);
      alert('Failed to save student details');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'gpa' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={isEditMode ? `/students/${id}` : "/students"}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors font-medium"
        >
          <ArrowLeft size={18} /> Back
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Edit Student Profile' : 'Register New Student'}
        </h2>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <User size={12} /> Full Name
              </label>
              <input
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter student's full name"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Mail size={12} /> Email Address
              </label>
              <input
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. student@school.com"
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <GraduationCap size={12} /> Grade / Class
                </label>
                <select
                  name="grade"
                  value={formData.grade}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="-2">Play Group</option>
                  <option value="-1">PP1</option>
                  <option value="0">PP2</option>
                  <option value="1">Grade 1</option>
                  <option value="2">Grade 2</option>
                  <option value="3">Grade 3</option>
                  <option value="4">Grade 4</option>
                  <option value="5">Grade 5</option>
                  <option value="6">Grade 6</option>
                  <option value="7">Grade 7</option>
                  <option value="8">Grade 8</option>
                  <option value="9">Grade 9</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <BarChart size={12} /> Term
                </label>
                <select
                  name="term"
                  value={formData.term}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value={1}>Term 1</option>
                  <option value={2}>Term 2</option>
                  <option value={3}>Term 3</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Current Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText size={12} /> Admission Number
                </label>
                <input
                  type="text"
                  name="admissionNumber"
                  value={formData.admissionNumber}
                  onChange={handleChange}
                  placeholder="e.g. ADM/2026/001"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={12} /> Date of Birth
                </label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck size={12} /> Blood Group
                </label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="">Unknown</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <X size={12} /> Allergies (if any)
                </label>
                <input
                  type="text"
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleChange}
                  placeholder="e.g. Peanuts, Aspirin"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare size={12} /> Medical Report / Notes
              </label>
              <textarea
                name="medicalReport"
                value={formData.medicalReport}
                onChange={(e) => setFormData({ ...formData, medicalReport: e.target.value })}
                placeholder="Any relevant medical information or reports"
                rows={4}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <X size={18} /> Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-2.5 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg shadow-gray-200 active:scale-[0.98]"
            >
              <Save size={18} /> {isEditMode ? 'Update Profile' : 'Register Student'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
        <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
          <GraduationCap size={18} /> Enrollment Policy
        </h4>
        <p className="text-xs text-blue-800 leading-relaxed font-medium">
          New students are assigned a unique EduControl ID automatically. Ensure the email address provided matches the one registered in the parent portal for synchronization.
        </p>
      </div>
    </div>
  );
};

export default StudentFormPage;
