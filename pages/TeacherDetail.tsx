
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { INITIAL_CLASS_SETTINGS } from '../constants';
import { adminService } from '../services/adminService';
import { Student } from '../types';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  CheckCircle,
  Award,
  ChevronRight,
  Clock,
  BookOpen,
  Users,
  Briefcase,
  Star,
  ExternalLink,
  Loader2
} from 'lucide-react';

interface TeacherDetailProps { }

const TeacherDetail: React.FC<TeacherDetailProps> = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [teacher, setTeacher] = useState<any | null>(null);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [academicYear] = useState(new Date().getFullYear());
  const [term] = useState(1);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id) {
          const [teacherData, studentData, timetableData] = await Promise.all([
            adminService.getTeacherById(id),
            adminService.getAllStudents(),
            adminService.getTimetableByTeacher(id)
          ]);

          setTeacher({
            id: teacherData._id,
            name: `${teacherData.firstName || ''} ${teacherData.lastName || ''}`.trim(),
            email: teacherData.email,
            phone: teacherData.phone,
            idNo: teacherData.idNo,
            classLevel: teacherData.teacherInfo?.classLevel,
            stream: teacherData.teacherInfo?.stream,
            attendance: teacherData.attendance || []
          });

          setAllStudents(Array.isArray(studentData) ? studentData : ((studentData as any).students || []));
          setTimetable(Array.isArray(timetableData) ? timetableData : []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Check if this teacher manages a class based on backend data
  const managedGrades = useMemo(() => {
    if (teacher?.classLevel) {
      return [`Grade ${teacher.classLevel} ${teacher.stream}`];
    }
    return [];
  }, [teacher]);

  // Find students in the classes managed by this teacher
  const managedStudents = useMemo(() => {
    if (!teacher?.classLevel) return [];

    return allStudents.filter(student =>
      student.classLevel === teacher.classLevel &&
      student.stream === teacher.stream
    ).map(s => ({
      id: s._id,
      name: s.name,
      status: s.alumniStatus ? 'Graduated' : 'Active',
      gpa: 0 // Performance data might need separate fetching if needed
    }));
  }, [allStudents, teacher]);

  const timetableByDay = useMemo(() => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grouped: Record<string, any[]> = {};

    days.forEach(day => {
      grouped[day] = [];
      const dayEntries = timetable.filter(t => t.day === day);
      dayEntries.forEach(entry => {
        entry.schedule.forEach((s: any) => {
          grouped[day].push({
            ...s,
            classLevel: entry.classLevel,
            stream: entry.stream
          });
        });
      });
      // Sort by start time
      grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  }, [timetable]);

  const filteredAttendance = useMemo(() => {
    if (!teacher?.attendance) return [];
    return teacher.attendance.filter((a: any) =>
      a.term === term && a.academicYear === academicYear
    );
  }, [teacher?.attendance, term, academicYear]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <p className="text-lg font-semibold">Teacher not found</p>
        <Link to="/portal/teachers" className="mt-4 text-blue-600 flex items-center gap-2 hover:underline">
          <ArrowLeft size={18} /> Back to Faculty
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FileText size={18} /> },
    { id: 'timetable', label: 'Teaching Schedule', icon: <Calendar size={18} /> },
    { id: 'attendance', label: 'Attendance History', icon: <CheckCircle size={18} /> },
    ...(managedGrades.length > 0 ? [{ id: 'students', label: 'Assigned Class Students', icon: <Users size={18} /> }] : []),
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/portal/teachers" className="hover:text-blue-600 transition-colors font-medium">Faculty</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium">{teacher.name}</span>
      </nav>

      {/* Header Profile Section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-200">
                {teacher.name.split(' ').map((n: string) => n[0]).join('')}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900">{teacher.name}</h1>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-tight">
                  Faculty Member
                </span>
              </div>
              <p className="text-lg text-gray-500 font-medium mt-1">
                ID Number: {teacher.idNo}
              </p>

              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={16} className="text-gray-400" />
                  {teacher.email || 'No email provided'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={16} className="text-gray-400" />
                  {teacher.phone}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <BookOpen size={16} className="text-gray-400" />
                  {teacher.classLevel ? `Grade ${teacher.classLevel} ${teacher.stream}` : 'No Class Assigned'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === tab.id
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 gap-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Briefcase size={20} className="text-blue-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Full Name</p>
                    <p className="font-semibold text-gray-900">{teacher.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">National ID</p>
                    <p className="font-semibold text-gray-900">{teacher.idNo}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Email Address</p>
                    <p className="font-semibold text-gray-900">{teacher.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
                    <p className="font-semibold text-gray-900">{teacher.phone}</p>
                  </div>
                </div>
              </div>

              {teacher.classLevel && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                    <h3 className="font-bold flex items-center gap-2"><Award size={18} className="text-blue-600" /> Assigned Class</h3>
                  </div>
                  <div className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center font-bold text-blue-600 border border-blue-100">
                      {teacher.classLevel}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">Grade {teacher.classLevel} {teacher.stream}</p>
                      <p className="text-sm text-gray-500">Class Teacher Responsibilities</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="font-bold mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                    <Mail size={16} /> Send Email
                  </button>
                  <button className="w-full py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
                    <Phone size={16} /> Contact
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timetable' && (
          <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Teaching Schedule</h3>
                <p className="text-sm text-gray-500 font-medium">Visualization of weekly teaching workload</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {Object.keys(timetableByDay).map((day) => (
                <div key={day} className="flex flex-col gap-4">
                  <div className="bg-gray-50 text-gray-900 text-center py-3 rounded-xl text-sm font-bold uppercase tracking-wider border border-gray-100">
                    {day}
                  </div>
                  <div className="space-y-3">
                    {timetableByDay[day].length > 0 ? (
                      timetableByDay[day].map((cls, cIdx) => (
                        <div key={cIdx} className="bg-white p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all">
                          <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase mb-2">
                            <Clock size={12} /> {cls.startTime} - {cls.endTime}
                          </div>
                          <h4 className="text-sm font-bold text-gray-900">{cls.subject}</h4>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 mt-2">
                            <Users size={10} /> Grade {cls.classLevel} {cls.stream}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-300 italic text-xs">No lessons</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center gap-3">
                <Clock size={16} className="text-blue-600" />
                <span className="text-sm font-black text-blue-900 uppercase">Current Term Focus:</span>
              </div>
              <span className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-black">
                TERM {term}, {academicYear}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Days Logged</p>
                <p className="text-2xl font-black text-gray-900">{filteredAttendance.length}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Present</p>
                <p className="text-2xl font-black text-green-600">{filteredAttendance.filter((a: any) => a.status === 'Present').length}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Absent</p>
                <p className="text-2xl font-black text-red-600">{filteredAttendance.filter((a: any) => a.status === 'Absent').length}</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Term/Year</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredAttendance.length > 0 ? (
                    [...filteredAttendance].reverse().map((record: any, idx: number) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-700">
                          {new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-700">Term {record.term || 'N/A'}</span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">{record.academicYear || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${record.status === 'Present' ? 'bg-green-100 text-green-700' :
                            record.status === 'Late' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-12 text-center text-gray-400 italic">No attendance records found for this term.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Class Students</h3>
                <p className="text-sm text-gray-500 font-medium">Students enrolled in Grade {teacher.classLevel} {teacher.stream}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">GPA</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {managedStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                      onClick={() => navigate(`/portal/students/${student.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            {student.name.split(' ').map((n: string) => n[0]).join('')}
                          </div>
                          <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight ${student.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-sm">{student.gpa.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right">
                        <ChevronRight size={16} className="ml-auto text-gray-300 group-hover:text-blue-600 transition-colors" />
                      </td>
                    </tr>
                  ))}
                  {managedStudents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-20 text-center text-gray-400 font-medium italic">
                        No students currently found in this classes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDetail;
