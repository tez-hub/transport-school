
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OfflineIndicator from './components/OfflineIndicator';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/public/AboutPage';
import AcademicsPage from './pages/public/AcademicsPage';
import CampusLifePage from './pages/public/CampusLifePage';
import ContactPage from './pages/public/ContactPage';
import AdmissionInfoPage from './pages/public/AdmissionInfoPage';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentDetail from './pages/StudentDetail';
import StudentFormPage from './pages/StudentFormPage';
import AdmissionPage from './pages/AdmissionPage';
import ClassManagement from './pages/ClassManagement';
import Teachers from './pages/Teachers';
import TeacherDetail from './pages/TeacherDetail';
import Classes from './pages/Classes';
import Insights from './pages/Insights';
import Notices from './pages/Notices';
import Reports from './pages/Reports';
import CreateTimetable from './pages/CreateTimetable';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import BusDriverDashboard from './pages/transport/BusDriverDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import MarkAttendance from './pages/MarkAttendance';
import ManageResults from './pages/ManageResults';
import StaffAttendance from './pages/StaffAttendance';
import TransportAdmin from './pages/transport/TransportAdmin';
import Communications from './pages/Communications';
import { MOCK_STUDENTS as INITIAL_STUDENTS, MOCK_TEACHERS as INITIAL_TEACHERS } from './constants';
import { Student, Teacher, UserRole, StudentResult } from './types';
import { authService } from './services/authService';
import FinanceAdmin from './pages/FinanceAdmin';

// Wrapper component to manage layout and authentication
const PortalLayout: React.FC<{
  isAuthenticated: boolean;
  userRole: UserRole;
  students: Student[];
  teachers: Teacher[];
  onLogout: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  addStudent: (s: Student) => void;
  updateStudent: (s: Student) => void;
  deleteStudent: (id: string) => void;
  transportOnlyMode: boolean;
}> = ({
  isAuthenticated,
  userRole,
  students,
  teachers,
  onLogout,
  isSidebarOpen,
  setIsSidebarOpen,
  addStudent,
  updateStudent,
  deleteStudent,
  updateStudentAttendance,
  updateTeacherAttendance,
  updateStudentResults,
  transportOnlyMode
}) => {
    const location = useLocation();
    const [isRestricted, setIsRestricted] = useState(false);
    const [statsLoading, setStatsLoading] = useState(userRole === 'Teacher');

    useEffect(() => {
      if (userRole === 'Teacher') {
        const checkAccess = async () => {
          const stats = await import('./services/teacherService').then(m => m.teacherService.getDashboardStats());
          if (stats) {
            setIsRestricted(stats.accessControl.isWeekend || !stats.accessControl.isClockedIn);
          }
          setStatsLoading(false);
        };
        checkAccess();
      } else {
        setIsRestricted(false);
        setStatsLoading(false);
      }
    }, [userRole]);

    if (!isAuthenticated) {
      return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (statsLoading) {
      return <div className="flex h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold">Verifying Access Credentials...</p>
        </div>
      </div>;
    }

    return (
      <div className="flex h-screen bg-white text-gray-900 overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onLogout={onLogout}
          role={userRole}
          isRestricted={isRestricted}
          transportOnlyMode={transportOnlyMode}
        />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header onMenuClick={() => setIsSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6 lg:p-8">
            <Routes>
              <Route path="/" element={
                userRole === 'Admin' ? <Dashboard /> :
                  userRole === 'Teacher' ? <TeacherDashboard /> :
                    userRole === 'BusDriver' ? <BusDriverDashboard students={students} /> :
                      userRole === 'Student' ? <StudentDashboard /> :
                        userRole === 'Parent' ? <ParentDashboard /> :
                          <Dashboard />
              } />
              {/* Restrict sensitive routes for teachers */}
              <Route path="/students" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <Students />} />
              <Route path="/students/new" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <StudentFormPage onSave={addStudent} />} />
              <Route path="/students/:id" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <StudentDetail onDelete={deleteStudent} onUpdate={updateStudent} />} />
              <Route path="/students/:id/edit" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <StudentFormPage students={students} onSave={updateStudent} />} />
              <Route path="/mark-attendance" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <MarkAttendance />} />
              <Route path="/manage-results" element={isRestricted && userRole === 'Teacher' ? <Navigate to="/portal" replace /> : <ManageResults />} />
              <Route path="finance" element={<FinanceAdmin />} />
              <Route path="/staff-attendance" element={<StaffAttendance />} />
              <Route path="/transport-admin" element={<TransportAdmin students={students} onUpdateStudent={updateStudent} />} />
              <Route path="/bus-manifest" element={<BusDriverDashboard students={students} />} />
              <Route path="/communications" element={<Communications />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/teachers/:id" element={<TeacherDetail />} />
              <Route path="/admission" element={<AdmissionPage onSave={addStudent} />} />
              <Route path="/class-management" element={<ClassManagement />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/insights" element={userRole === 'Parent' ? <Notices /> : <Insights />} />
              <Route path="/notices" element={<Notices />} />
              <Route path="/create-timetable" element={userRole === 'Teacher' ? <CreateTimetable /> : <CreateTimetable />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="*" element={<Navigate to="/portal" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    );
  };

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<UserRole>('Admin');
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS as Student[]);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS as Teacher[]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [transportOnlyMode, setTransportOnlyMode] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/settings/admin');
        const data = await response.json();
        setTransportOnlyMode(data.transportOnlyMode || false);
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();

    const user = authService.getCurrentUser();
    if (user) {
      setIsAuthenticated(true);
      // Map user role properly
      const roleMap: Record<string, UserRole> = {
        'admin': 'Admin',
        'teacher': 'Teacher',
        'student': 'Student',
        'parent': 'Parent',
        'bus_driver': 'BusDriver',
        'clerk': 'Admin'
      };
      // Ensure we handle both lowercase API roles and already mapped roles if stored differently
      const role = user.role.toLowerCase();
      setUserRole(roleMap[role] || 'Student');
    }
    setIsLoading(false);
  }, []);

  const addStudent = (student: Student) => {
    setStudents(prev => [...prev, student]);
  };

  const updateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const updateStudentAttendance = (date: string, attendanceMap: Record<string, 'Present' | 'Absent' | 'Late'>) => {
    setStudents(prev => prev.map(student => {
      const status = attendanceMap[student.id];
      if (status) {
        return {
          ...student,
          attendance: { ...(student.attendance || {}), [date]: status }
        };
      }
      return student;
    }));
  };

  const updateTeacherAttendance = (date: string, attendanceMap: Record<string, 'Present' | 'Absent' | 'Late'>) => {
    setTeachers(prev => prev.map(teacher => {
      const status = attendanceMap[teacher.id];
      if (status) {
        return {
          ...teacher,
          attendance: { ...(teacher.attendance || {}), [date]: status }
        };
      }
      return teacher;
    }));
  };

  const updateStudentResults = (studentId: string, result: StudentResult) => {
    setStudents(prev => prev.map(student => {
      if (student.id === studentId) {
        const existingResults = student.results || [];
        const updatedResults = [...existingResults, result];
        return { ...student, results: updatedResults };
      }
      return student;
    }));
  };

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <HashRouter>
      <OfflineIndicator />
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage isAuthenticated={isAuthenticated} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/academics" element={<AcademicsPage />} />
        <Route path="/campus-life" element={<CampusLifePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admission-info" element={<AdmissionInfoPage />} />

        {/* Auth Routes - direct to portal if already authenticated */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/portal" replace /> : <LoginPage onLogin={handleLogin} />
        } />
        <Route path="/signup" element={
          isAuthenticated ? <Navigate to="/portal" replace /> : <SignupPage onSignup={() => handleLogin('Admin')} />
        } />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Protected Portal Routes */}
        <Route path="/portal/*" element={
          <PortalLayout
            isAuthenticated={isAuthenticated}
            userRole={userRole}
            students={students}
            teachers={teachers}
            onLogout={handleLogout}
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
            addStudent={addStudent}
            updateStudent={updateStudent}
            deleteStudent={deleteStudent}
            updateStudentAttendance={updateStudentAttendance}
            updateTeacherAttendance={updateTeacherAttendance}
            updateStudentResults={updateStudentResults}
            transportOnlyMode={transportOnlyMode}
          />
        } />

        {/* Redirect unknown routes back to landing or portal */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
