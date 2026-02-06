
import React from 'react';
import {
  Users,
  GraduationCap,
  School,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  Award,
  Zap,
  // Added CheckCircle2 to imports
  CheckCircle2,
  Lock,
  Unlock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const StatCard: React.FC<{
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: 'up' | 'down';
  trendValue: string;
}> = ({ title, value, icon, trend, trendValue }) => (
  <div className="bg-white p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0_0_#000000] bouncy-btn group">
    <div className="flex items-center justify-between mb-6">
      <div className="w-14 h-14 bg-blue-100 rounded-2xl border-2 border-black flex items-center justify-center text-blue-600 group-hover:rotate-6 transition-transform">
        {icon}
      </div>
      <div className={`flex items-center gap-1 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border-2 border-black ${trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {trendValue}
        {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
      </div>
    </div>
    <h3 className="text-gray-500 text-xs font-black uppercase tracking-widest mb-1">{title}</h3>
    <p className="text-4xl font-black text-gray-900">{value}</p>
  </div>
);

import { adminService } from '../services/adminService';
import { authService } from '../services/authService';

const Dashboard: React.FC = () => {
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [user, setUser] = React.useState<any>(null);

  const [academicYear] = React.useState(new Date().getFullYear());
  const [term] = React.useState(1);
  const [canAddResults, setCanAddResults] = React.useState(false);
  const [updatingSettings, setUpdatingSettings] = React.useState(false);


  React.useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [
          studentCountRes,
          teacherCountRes,
          attendanceStats,
          staffStats,
          attendanceChartData,
          performances,
          recentStudents,
          recentAnnouncements,
          settingsRes
        ] = await Promise.all([
          adminService.getStudentCount(),
          adminService.getTeacherCount(),
          adminService.getAttendanceStats(term, academicYear),
          adminService.getStaffAttendanceStats(term, academicYear),
          adminService.getAttendanceChart(term, academicYear),
          adminService.getAllPerformances(),
          adminService.getRecentStudents(),
          adminService.getRecentAnnouncements(),
          adminService.getSettings()
        ]);

        // Calculate Grade Distribution
        const distribution: any = { 'A': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0 };
        const getGrade = (score: number) => {
          if (score >= 80) return 'A';
          if (score >= 70) return 'B';
          if (score >= 60) return 'C';
          if (score >= 50) return 'D';
          return 'F';
        };

        if (Array.isArray(performances)) {
          performances.forEach((p: any) => {
            p.subjects?.forEach((s: any) => {
              const grade = getGrade(s.score);
              distribution[grade]++;
            });
          });
        }

        const formattedGradeDistribution = Object.keys(distribution).map(grade => ({
          grade,
          count: distribution[grade]
        }));

        // Map Chart Data
        const mappedChartData = Array.isArray(attendanceChartData) ? attendanceChartData.map((d: any) => ({
          name: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
          male: parseFloat(d.maleAttendance || d.attendancePercentage),
          female: parseFloat(d.femaleAttendance || d.attendancePercentage)
        })) : [];

        // Map Activities
        const activities = [
          ...recentStudents.map((s: any) => ({
            user: s.name,
            action: "joined the adventure",
            time: "Recently",
            type: "Enrollment"
          })),
          ...recentAnnouncements.map((a: any) => ({
            user: "Admin",
            action: `shared: ${a.title}`,
            time: "Recently",
            type: "Announcement"
          }))
        ].slice(0, 4);

        setStats({
          totalStudents: studentCountRes.count || 0,
          totalTeachers: teacherCountRes.count || 0,
          studentAttendancePercentage: attendanceStats.schoolAttendancePercentage || "0",
          staffAttendancePercentage: staffStats.staffAttendancePercentage || "0",
          gradeDistribution: formattedGradeDistribution,
          attendanceChart: mappedChartData,
          activities
        });

        // Settings logic
        if (settingsRes && typeof settingsRes.canAddResults !== 'undefined') {
          setCanAddResults(settingsRes.canAddResults);
        }

        setUser(authService.getCurrentUser());
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  if (loading) {
    return <div className="p-20 text-center font-black text-2xl animate-pulse">LOADING DASHBOARD...</div>;
  }

  if (!stats) {
    return <div className="p-20 text-center font-black text-2xl text-red-600">FAILED TO LOAD DASHBOARD</div>;
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Main Campus HQ</h2>
          <p className="text-gray-500 font-bold">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.firstName || 'Admin'}
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={async () => {
              setUpdatingSettings(true);
              try {
                const newStatus = !canAddResults;
                await adminService.updateSettings({ canAddResults: newStatus });
                setCanAddResults(newStatus);
              } catch (error) {
                console.error('Failed to update settings', error);
              } finally {
                setUpdatingSettings(false);
              }
            }}
            className={`px-6 py-4 rounded-[2rem] font-black transition-all border-4 border-black shadow-[6px_6px_0_0_#000000] bouncy-btn flex items-center justify-center gap-2 ${canAddResults ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
            disabled={updatingSettings}
          >
            {canAddResults ? <Unlock size={20} /> : <Lock size={20} />}
            {canAddResults ? 'RESULTS OPEN' : 'RESULTS CLOSED'}
          </button>

        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard
          title="Students"
          value={stats.totalStudents.toLocaleString()}
          icon={<Users size={28} />}
          trend="up"
          trendValue="+12%"
        />
        <StatCard
          title="Attendance"
          value={`${stats.studentAttendancePercentage}%`}
          icon={<School size={28} />}
          trend="down"
          trendValue="-2%"
        />
        <StatCard
          title="Teachers Attendance"
          value={`${stats.staffAttendancePercentage}%`}
          icon={<Award size={28} />}
          trend="up"
          trendValue="+0.4%"
        />
        <StatCard
          title="Teachers"
          value={stats.totalTeachers.toString()}
          icon={<Star size={28} />}
          trend="up"
          trendValue="+5%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border-4 border-black shadow-[12px_12px_0_0_#000000]">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
            <TrendingUp size={24} className="text-blue-600" />Weekly Attendance
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.attendanceChart}>
                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '24px', border: '4px solid black', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="male" stroke="#2563eb" strokeWidth={6} fillOpacity={0.1} fill="#2563eb" name="Male Students" />
                <Area type="monotone" dataKey="female" stroke="#ec4899" strokeWidth={6} fillOpacity={0.1} fill="#ec4899" name="Female Students" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] border-4 border-black shadow-[12px_12px_0_0_#000000]">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
            <Award size={24} className="text-blue-600" /> Star Grades
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.gradeDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="5 5" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="grade" type="category" axisLine={false} tickLine={false} tick={{ fill: '#000', fontWeight: 900, fontSize: 14 }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="count" fill="#2563eb" stroke="#000" strokeWidth={2} radius={[0, 100, 100, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border-4 border-black shadow-[12px_12px_0_0_#000000] overflow-hidden">
        <div className="p-8 border-b-4 border-black flex items-center justify-between bg-blue-50">
          <h3 className="text-2xl font-black">Adventures Log</h3>
          <button className="text-blue-600 font-black hover:underline uppercase tracking-widest text-sm">See All</button>
        </div>
        <div className="divide-y-4 divide-black">
          {stats.activities.map((item: any, idx: number) => (
            <div key={idx} className="p-6 hover:bg-blue-50/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center font-black text-xl border-2 border-white rotate-3 group-hover:rotate-0 transition-transform">
                  {item.user[0]}
                </div>
                <div>
                  <p className="text-lg font-black text-gray-900">
                    <span className="text-blue-600 underline decoration-black decoration-2">{item.user}</span> {item.action}
                  </p>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">{item.time}</p>
                </div>
              </div>
              <span className="px-5 py-2 bg-white border-4 border-black text-black text-xs font-black rounded-full uppercase tracking-widest sticker-shadow">
                {item.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
