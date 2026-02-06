import { Student } from '../types';
import { getGradeName } from '../constants';

import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api`;

const getHeaders = () => {
    const userStr = localStorage.getItem('user');
    const token = userStr ? JSON.parse(userStr).token : '';
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export interface TeacherDashboardStats {
    teacherName: string;
    assignedClass: {
        level: number;
        stream: string;
    };
    studentCount: number;
    todaySessions: {
        subject: string;
        startTime: string;
        endTime: string;
        classLevel: number;
        stream: string;
    }[];
    performance: {
        avgGPA: number;
        attendanceToday: number;
    };
    accessControl: {
        isClockedIn: boolean;
        isWeekend: boolean;
        isAfterHours: boolean;
        canAddResults: boolean;
    };
}

export const teacherService = {
    getDashboardStats: async (): Promise<TeacherDashboardStats | null> => {
        try {
            const response = await fetch(`${API_URL}/teachers/dashboard-stats`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch dashboard stats');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching teacher dashboard stats:', error);
            return null;
        }
    },

    getStudents: async (teacherId: string): Promise<Student[]> => {
        try {
            const response = await fetch(`${API_URL}/teachers/teachers/${teacherId}/students`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch students');
            }

            const data = await response.json();
            const students = Array.isArray(data.students) ? data.students : [];

            return students.map((s: any) => ({
                id: s._id,
                name: s.name,
                classLevel: s.classLevel,
                grade: getGradeName(s.classLevel),
                stream: s.stream,
                status: s.alumniStatus ? 'Graduated' : 'Active',
                email: s.email || 'N/A',
                gpa: s.gpa || 0,
                attendance: s.attendance || [],
                results: s.performance || []
            }));
        } catch (error) {
            console.error('Error fetching teacher students:', error);
            return [];
        }
    },

    saveBulkResults: async (data: {
        term: number,
        academicYear: number,
        classLevel: number,
        examType: string,
        subject: string,
        data: { studentId: string, score: number, expectation: string, remarks?: string }[]
    }): Promise<boolean> => {
        try {
            const response = await fetch(`${API_URL}/performances/bulk`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });

            console.log(response)

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to save bulk results');
            }

            return true;
        } catch (error) {
            console.error('Error saving bulk results:', error);
            return false;
        }
    },

    updatePerformance: async (studentId: string, performanceId: string, data: any): Promise<boolean> => {
        try {
            const response = await fetch(`${API_URL}/performances/performances/${studentId}/${performanceId}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update performance');
            }

            return true;
        } catch (error) {
            console.error('Error updating performance:', error);
            return false;
        }
    },

    updateAttendance: async (studentId: string, data: { date: string, status: string }): Promise<boolean> => {
        try {
            const response = await fetch(`${API_URL}/attendance/attendance/${studentId}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update attendance');
            }

            return true;
        } catch (error) {
            console.error('Error updating attendance:', error);
            return false;
        }
    }
};
