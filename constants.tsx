
import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserSquare2,
  BookOpen,
  BarChart3,
  Settings,
  BrainCircuit,
  CalendarPlus,
  UserPlus,
  Settings2,
  Map,
  Truck,
  CreditCard,
  Bell,
  GraduationCap,
  ClipboardCheck,
  Award,
  Bus,
  MessageSquare
} from 'lucide-react';
import { BusRoute } from './types';

export const ADMIN_NAV = [
  { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
  { label: 'Communications', path: '/communications', icon: <MessageSquare size={20} /> },
  { label: 'Admission', path: '/admission', icon: <UserPlus size={20} /> },
  { label: 'Staff Attendance', path: '/staff-attendance', icon: <ClipboardCheck size={20} /> },
  { label: 'Students', path: '/students', icon: <Users size={20} /> },
  { label: 'Teachers', path: '/teachers', icon: <UserSquare2 size={20} /> },
  { label: 'Transport', path: '/transport-admin', icon: <Bus size={20} /> },
  { label: 'Class Manager', path: '/class-management', icon: <Settings2 size={20} /> },
  { label: 'AI Insights', path: '/insights', icon: <BrainCircuit size={20} /> },
  { label: 'Reports', path: '/reports', icon: <BarChart3 size={20} /> },
];

export const TEACHER_NAV = [
  { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
  { label: 'Attendance', path: '/mark-attendance', icon: <ClipboardCheck size={20} /> },
  { label: 'Results', path: '/manage-results', icon: <Award size={20} /> },
  { label: 'My Students', path: '/students', icon: <Users size={20} /> },
  { label: 'Schedule', path: '/create-timetable', icon: <CalendarPlus size={20} /> },
];

export const STUDENT_NAV = [
  { label: 'My Profile', path: '/', icon: <GraduationCap size={20} /> },
  { label: 'My Classes', path: '/classes', icon: <BookOpen size={20} /> },
  { label: 'Fees', path: '/reports', icon: <CreditCard size={20} /> },
];

export const PARENT_NAV = [
  { label: 'Family Hub', path: '/', icon: <Users size={20} /> },
  { label: 'Payments', path: '/reports', icon: <CreditCard size={20} /> },
  { label: 'Notices', path: '/insights', icon: <Bell size={20} /> },
];

export const BUS_DRIVER_NAV = [
  { label: 'Route Plan', path: '/', icon: <Truck size={20} /> },
  { label: 'Manifest', path: '/bus-manifest', icon: <Users size={20} /> },
];

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 'RT-402',
    name: 'Downtown - West Campus',
    driverId: 'driver-1',
    busNumber: 'B-22',
    stops: [
      { name: 'Central Park East', time: '07:30 AM' },
      { name: 'Baker Street 221B', time: '07:45 AM' },
      { name: 'Blue Ridge Heights', time: '08:10 AM' },
      { name: 'West School Gate', time: '08:30 AM' },
    ]
  },
  {
    id: 'RT-105',
    name: 'North Valley Express',
    driverId: 'driver-2',
    busNumber: 'B-15',
    stops: [
      { name: 'Valley Mall', time: '07:15 AM' },
      { name: 'Greenwood Park', time: '07:40 AM' },
      { name: 'North High St', time: '08:05 AM' },
      { name: 'East School Gate', time: '08:25 AM' },
    ]
  }
];

export const MOCK_STUDENTS = [
  { id: '1', name: 'Alex Johnson', grade: '10th Grade', status: 'Active', email: 'alex.j@school.com', gpa: 3.8, results: [], transportPaid: true, busRouteId: 'RT-402' },
  { id: '2', name: 'Sarah Miller', grade: '12th Grade', status: 'Active', email: 'sarah.m@school.com', gpa: 3.9, results: [], transportPaid: false },
  { id: '3', name: 'James Wilson', grade: '11th Grade', status: 'On Leave', email: 'james.w@school.com', gpa: 3.2, results: [], transportPaid: true, busRouteId: 'RT-105' },
  { id: '4', name: 'Emma Davis', grade: '9th Grade', status: 'Active', email: 'emma.d@school.com', gpa: 4.0, results: [], transportPaid: true, busRouteId: 'RT-402' },
  { id: '5', name: 'Michael Brown', grade: '10th Grade', status: 'Active', email: 'michael.b@school.com', gpa: 3.5, results: [], transportPaid: false },
];

export const MOCK_TEACHERS = [
  { id: '1', name: 'Dr. Robert Carter', subject: 'Mathematics', experience: 12, performance: 95, classes: ['10th Grade', '12th Grade'], attendance: {} },
  { id: '2', name: 'Prof. Helen Clark', subject: 'Physics', experience: 8, performance: 88, classes: ['11th Grade'], attendance: {} },
  { id: '3', name: 'Mr. David Lee', subject: 'English', experience: 5, performance: 92, classes: ['9th Grade'], attendance: {} },
];

export const INITIAL_CLASS_SETTINGS = [
  { grade: '9th Grade', teacherId: '3', fee: 1200 },
  { grade: '10th Grade', teacherId: '1', fee: 1500 },
  { grade: '11th Grade', teacherId: '2', fee: 1800 },
  { grade: '12th Grade', teacherId: '1', fee: 2000 },
];

export const GRADE_MAPPING: Record<number, string> = {
  [-2]: 'Play Group',
  [-1]: 'PP1',
  [0]: 'PP2',
  [1]: 'Grade 1',
  [2]: 'Grade 2',
  [3]: 'Grade 3',
  [4]: 'Grade 4',
  [5]: 'Grade 5',
  [6]: 'Grade 6',
  [7]: 'Grade 7',
  [8]: 'Grade 8',
  [9]: 'Grade 9',
};

export const getGradeName = (classLevel: number | string) => {
  const level = typeof classLevel === 'string' ? parseInt(classLevel) : classLevel;
  return GRADE_MAPPING[level] || `Grade ${level}`;
};
