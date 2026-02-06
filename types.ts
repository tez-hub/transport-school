
export type UserRole = 'Admin' | 'Teacher' | 'Student' | 'Parent' | 'BusDriver';

export interface Parent {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  idNo: string;
  password?: string;
  relation: string;
  address: string;
  childrenIds?: string[];
}

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface StudentResult {
  subject: string;
  score: number;
  total: number;
  date: string;
  remarks?: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  stream: string;
  status: 'Active' | 'On Leave' | 'Graduated';
  email: string;
  gpa: number;
  parent?: Parent;
  attendance?: Record<string, 'Present' | 'Absent' | 'Late'>;
  results?: StudentResult[];
  transportPaid?: boolean;
  busRouteId?: string;
  admissionNumber?: string;
  dob?: string;
  medicalReport?: string;
  bloodGroup?: string;
  allergies?: string;
}

export interface Teacher {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  idNo?: string;
  subject?: string;
  experience?: number;
  classes?: string[];
  performance?: number;
  attendance?: any[];
}

export interface BusStop {
  name: string;
  time: string;
}

export interface BusRoute {
  id: string;
  name: string;
  driverId: string;
  busNumber: string;
  stops: BusStop[];
}

export interface ClassSetting {
  grade: string;
  teacherId: string;
  fee: number;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  activeClasses: number;
  averageAttendance: string;
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole | string;
  token?: string;
}
