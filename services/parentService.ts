

interface Student {
    _id: string;
    name: string;
    classLevel: number;
    stream: string;
    term: number;
    grade?: string;
    status?: string;
    attendancePercentage?: string;
    feeBalance?: number;
    email?: string;
    transportPaid?: boolean;
    busRouteId?: string;
    gpa?: number;
    performance?: {
        subjects: {
            subject: string;
            score: number;
            expectation: string;
        }[];
    };
    timetable?: {
        day: string;
        schedule: {
            subject: string;
            startTime: string;
            endTime: string;
            teacher: {
                firstName: string;
                lastName: string;
            };
        }[];
    }[];
}

interface ParentData {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    students: Student[];
}

import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api`;

const getHeaders = () => {
    const userStr = localStorage.getItem('user');
    const token = userStr ? JSON.parse(userStr).token : '';
    return {
        'Authorization': `Bearer ${token}`
    };
};

export const parentService = {
    getParentStudents: async (parentId: string): Promise<Student[]> => {
        try {
            const response = await fetch(`${API_URL}/students/student/parents-with-students/${parentId}`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch students');
            }

            const data: ParentData[] = await response.json();

            // The API returns an array of parents, we just need the students of the first (and only) parent
            if (data.length > 0 && data[0].students) {
                return data[0].students;
            }

            return [];
        } catch (error) {
            console.error('Error fetching parent students:', error);
            throw error;
        }
    },

    getStudentById: async (studentId: string): Promise<Student> => {
        try {
            const response = await fetch(`${API_URL}/students/${studentId}`, {
                headers: getHeaders()
            });

            console.log(response);

            if (!response.ok) {
                throw new Error('Failed to fetch student details');
            }

            const student: Student = await response.json();
            return student;
        } catch (error) {
            console.error('Error fetching student details:', error);
            throw error;
        }
    },

    getAnnouncements: async (): Promise<any[]> => {
        try {
            const response = await fetch(`${API_URL}/communication/notifications`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch announcements');
            }

            const data = await response.json();
            return Array.isArray(data) ? data : (data.announcements || []);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            return [];
        }
    },

    getStudentPerformance: async (studentId: string): Promise<any> => {
        try {
            const response = await fetch(`${API_URL}/performances/student/${studentId}`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                if (response.status === 404) return []; // Handle no records found gracefully
                throw new Error('Failed to fetch performance');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching performance:', error);
            return [];
        }
    },

    getClassTimetable: async (classLevel: number, stream: string): Promise<any> => {
        try {
            const response = await fetch(`${API_URL}/timetable/per-class-stream/${classLevel}/${stream}`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                if (response.status === 404) return [];
                throw new Error('Failed to fetch timetable');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching timetable:', error);
            return [];
        }
    },

    getFinancialReports: async (): Promise<any[]> => {
        try {
            const response = await fetch(`${API_URL}/financial-report`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch reports');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching financial reports:', error);
            return [];
        }
    },

    getStudentReceipts: async (studentId: string): Promise<any[]> => {
        try {
            const response = await fetch(`${API_URL}/receipts/receipts/student/${studentId}`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch receipts');
            }

            const data = await response.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('Error fetching student receipts:', error);
            return [];
        }
    },

    updateStudentLocation: async (studentId: string, data: { pickupLocation?: { lat: number, lng: number }, dropoffLocation?: { lat: number, lng: number } }): Promise<any> => {
        try {
            const response = await fetch(`${API_URL}/students/${studentId}`, {
                method: 'PUT',
                headers: {
                    ...getHeaders(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error('Failed to update student location');
            }

            return await response.json();
        } catch (error) {
            console.error('Error updating student location:', error);
            throw error;
        }
    }
};
