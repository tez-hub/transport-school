import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Student } from '../types';
import { adminService } from '../services/adminService';
import { MoreHorizontal, Plus, Filter, Download, Search, ChevronDown, ChevronRight, Users, Loader2, ArrowUpCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { teacherService } from '../services/teacherService';
import { getGradeName } from '../constants';

interface StudentsProps {
  students?: Student[];
}

const Students: React.FC<StudentsProps> = ({ students: initialStudents }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPromoting, setIsPromoting] = useState(false);

  const currentUser = authService.getCurrentUser();
  const isTeacher = currentUser?.role.toLowerCase() === 'teacher';

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        let data;
        if (isTeacher && currentUser?._id) {
          data = await teacherService.getStudents(currentUser._id);
          setStudents(data);
        } else {
          const rawData = await adminService.getAllStudents();
          data = rawData.map((s: any) => ({
            id: s._id,
            name: s.name,
            grade: getGradeName(s.classLevel),
            stream: s.stream,
            status: s.alumniStatus ? 'Graduated' : 'Active',
            email: s.email || (s.parent?.email || 'N/A'),
            gpa: s.gpa || 0,
            transportPaid: s.transportPaid || false,
            busRouteId: s.bus?._id || s.bus
          }));
          setStudents(data);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [isTeacher, currentUser?._id]);

  const handlePromoteAll = async () => {
    const confirmed = window.confirm(
      "CRITICAL ACTION: This will move ALL students to the next Term. Students in Term 3 will advance to the next Grade. Are you sure you want to proceed?"
    );

    if (!confirmed) return;

    try {
      setIsPromoting(true);
      await adminService.progressAllStudents();
      alert("All students progressed successfully!");
      window.location.reload(); // Refresh to show new terms/grades
    } catch (error: any) {
      console.error('Promotion failed:', error);
      alert(error.message || 'Failed to progress students');
    } finally {
      setIsPromoting(false);
    }
  };


  // Group students by grade
  const groupedStudents = useMemo(() => {
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const groups: Record<string, Student[]> = {};
    filtered.forEach(student => {
      if (!groups[student.grade]) {
        groups[student.grade] = [];
      }
      groups[student.grade].push(student);
    });

    // Sort grades logically if possible (e.g., 9th before 10th)
    return Object.keys(groups).sort((a, b) => {
      const numA = parseInt(a) || 0;
      const numB = parseInt(b) || 0;
      return numA - numB;
    }).reduce((acc, key) => {
      acc[key] = groups[key];
      return acc;
    }, {} as Record<string, Student[]>);
  }, [searchTerm, students]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  const toggleGroup = (grade: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [grade]: !prev[grade]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Student Directory</h2>
          <p className="text-gray-500">Manage and view students grouped by class.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
            <Download size={18} /> Export
          </button>
          {!isTeacher && (
            <button
              onClick={handlePromoteAll}
              disabled={isPromoting}
              className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-gray-900 transition-colors disabled:opacity-50"
            >
              {isPromoting ? <Loader2 className="animate-spin" size={18} /> : <ArrowUpCircle size={18} />}
              Promote All
            </button>
          )}
          <button
            onClick={() => navigate('/students/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} /> Add Student
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">
          <Filter size={18} /> Advanced Filter
        </button>
      </div>

      <div className="space-y-4">
        {/* Fix: Cast Object.entries to ensure studentsInGrade is typed as Student[] */}
        {(Object.entries(groupedStudents) as [string, Student[]][]).map(([grade, studentsInGrade]) => {
          const isExpanded = expandedGroups[grade] !== false; // Default to expanded

          return (
            <div key={grade} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <button
                onClick={() => toggleGroup(grade)}
                className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 border-b border-gray-100 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {isExpanded ? <ChevronDown size={20} className="text-gray-400" /> : <ChevronRight size={20} className="text-gray-400" />}
                  <h3 className="font-bold text-gray-900">{grade}</h3>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-bold uppercase tracking-wider">
                    {studentsInGrade.length} Students
                  </span>
                </div>
                <MoreHorizontal size={18} className="text-gray-400" />
              </button>

              {isExpanded && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <th className="px-6 py-3">Student Name</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Email Address</th>
                        <th className="px-6 py-3">GPA Performance</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {/* Fix: studentsInGrade is now recognized as Student[] */}
                      {studentsInGrade.map((student) => (
                        <tr
                          key={student.id}
                          className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                          onClick={() => navigate(`/portal/students/${student.id}`)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                {student.name.split(' ').map(n => n[0]).join('')}
                              </div>
                              <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{student.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tight ${student.status === 'Active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                              }`}>
                              {student.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 font-medium">{student.email}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                                <div
                                  className={`h-full ${student.gpa >= 3.5 ? 'bg-green-500' : 'bg-blue-600'}`}
                                  style={{ width: `${(student.gpa / 4) * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-black text-gray-900">{student.gpa.toFixed(2)}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-xs font-black text-blue-600 hover:text-blue-800 uppercase tracking-wider">Details</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}

        {Object.keys(groupedStudents).length === 0 && (
          <div className="py-20 text-center bg-white rounded-xl border border-dashed border-gray-300">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 text-gray-400 mb-4">
              <Users size={32} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No students found</h3>
            <p className="text-gray-500">Try adjusting your search terms or filters.</p>
            <button
              onClick={() => setSearchTerm('')}
              className="mt-4 text-blue-600 font-bold hover:underline"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Students;
