import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api`;

const getHeaders = () => {
    const userStr = localStorage.getItem('user');
    const token = userStr ? JSON.parse(userStr).token : '';
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
};

export const adminService = {
    getStudentCount: async (): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/students/count`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching student count:', error);
            return { count: 0 };
        }
    },
    getTeacherCount: async (): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/auth/teachers-count`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching teacher count:', error);
            return { count: 0 };
        }
    },
    getAttendanceStats: async (term?: number, academicYear?: number): Promise<any> => {
        try {
            const query = new URLSearchParams();
            if (term) query.append('term', term.toString());
            if (academicYear) query.append('academicYear', academicYear.toString());
            const res = await fetch(`${API_URL}/attendance/school/attendance-percentage?${query}`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching attendance stats:', error);
            return { schoolAttendancePercentage: "0" };
        }
    },
    getAttendanceChart: async (term?: number, academicYear?: number): Promise<any[]> => {
        try {
            const query = new URLSearchParams();
            if (term) query.append('term', term.toString());
            if (academicYear) query.append('academicYear', academicYear.toString());
            const res = await fetch(`${API_URL}/attendance/school/attendance-percentage-per-day?${query}`, { headers: getHeaders() });
            const data = await res.json();
            return Array.isArray(data) ? data : (data.attendancePercentageByDate || []);
        } catch (error) {
            console.error('Error fetching attendance chart:', error);
            return [];
        }
    },
    getStaffAttendanceStats: async (term?: number, academicYear?: number): Promise<any> => {
        try {
            const query = new URLSearchParams();
            if (term) query.append('term', term.toString());
            if (academicYear) query.append('academicYear', academicYear.toString());
            const res = await fetch(`${API_URL}/attendance/staff/attendance-percentage?${query}`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching staff attendance stats:', error);
            return { staffAttendancePercentage: "0" };
        }
    },
    getAllPerformances: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/performances`, { headers: getHeaders() });
            const data = await res.json();
            // Handle both array and wrapped object responses
            if (Array.isArray(data)) return data;
            if (data && Array.isArray(data.performances)) return data.performances;
            return [];
        } catch (error) {
            console.error('Error fetching performances:', error);
            return [];
        }
    },
    getRecentStudents: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/students`, { headers: getHeaders() });
            const data = await res.json();
            const students = Array.isArray(data) ? data : (data.students || []);
            return Array.isArray(students) ? students.slice(-2).reverse() : [];
        } catch (error) {
            console.error('Error fetching recent students:', error);
            return [];
        }
    },
    getRecentAnnouncements: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/announcement`, { headers: getHeaders() });
            const data = await res.json();
            const announcements = Array.isArray(data) ? data : (data.announcements || []);
            return Array.isArray(announcements) ? announcements.slice(-2).reverse() : [];
        } catch (error) {
            console.error('Error fetching recent announcements:', error);
            return [];
        }
    },
    getDropOffPoints: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/drop-off`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching drop off points:', error);
            return [];
        }
    },
    createDropOffPoint: async (data: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/drop-off`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('Failed to create drop-off point');
            return res.json();
        } catch (error) {
            console.error('Error creating drop-off point:', error);
            throw error;
        }
    },
    updateDropOffPoint: async (id: string, data: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/drop-off/${id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('Failed to update drop-off point');
            return res.json();
        } catch (error) {
            console.error('Error updating drop-off point:', error);
            throw error;
        }
    },
    deleteDropOffPoint: async (id: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/drop-off/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            if (!res.ok) throw new Error('Failed to delete drop-off point');
            return res.json();
        } catch (error) {
            console.error('Error deleting drop-off point:', error);
            throw error;
        }
    },
    registerParent: async (parentData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/auth/register-parent`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(parentData)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to register parent');
            }
            return res.json();
        } catch (error) {
            console.error('Error registering parent:', error);
            throw error;
        }
    },
    addStudent: async (studentData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(studentData)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to add student');
            }
            return res.json();
        } catch (error) {
            console.error('Error adding student:', error);
            throw error;
        }
    },
    updateStudent: async (id: string, studentData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/${id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(studentData)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to update student');
            }
            return res.json();
        } catch (error) {
            console.error('Error updating student:', error);
            throw error;
        }
    },
    getAllStudents: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/students`, { headers: getHeaders() });
            const data = await res.json();
            return Array.isArray(data) ? data : (data.students || []);
        } catch (error) {
            console.error('Error fetching students:', error);
            return [];
        }
    },
    getAllTeachers: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/teachers`, { headers: getHeaders() });
            const data = await res.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('Error fetching teachers:', error);
            return [];
        }
    },
    createTeacher: async (teacherData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/teachers`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(teacherData)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to recruit teacher');
            }
            return res.json();
        } catch (error) {
            console.error('Error recruiting teacher:', error);
            throw error;
        }
    },
    getTeacherByClass: async (classLevel: number, stream: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/teachers/teacher/by-class/${classLevel}/${stream}`, { headers: getHeaders() });
            if (!res.ok) return null;
            return res.json();
        } catch (error) {
            console.error('Error fetching teacher by class:', error);
            return null;
        }
    },
    getTeacherById: async (id: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/teachers/${id}`, { headers: getHeaders() });
            if (!res.ok) throw new Error('Failed to fetch teacher details');
            return res.json();
        } catch (error) {
            console.error('Error fetching teacher details:', error);
            throw error;
        }
    },
    getTimetableByTeacher: async (teacherId: string): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/timetable/teacher/${teacherId}`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching teacher timetable:', error);
            return [];
        }
    },
    getStudentsByTeacherId: async (teacherId: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/teachers/teachers/${teacherId}/students`, { headers: getHeaders() });
            if (!res.ok) return { students: [] };
            return res.json();
        } catch (error) {
            console.error('Error fetching students by teacher ID:', error);
            return { students: [] };
        }
    },
    getAllClassFees: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/fees/class-fees`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching class fees:', error);
            return [];
        }
    },
    createFee: async (feeData: { classLevel: number, term: number, academicYear: number, items: any[] }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/fees/set-fee`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(feeData)
            });
            if (!res.ok) throw new Error('Failed to save class fee');
            return res.json();
        } catch (error) {
            console.error('Error saving class fee:', error);
            throw error;
        }
    },
    recordPayment: async (paymentData: { studentId: string, feeId: string, amount: number }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/fees/add-payment`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(paymentData)
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to record payment');
            }
            return res.json();
        } catch (error) {
            console.error('Error recording payment:', error);
            throw error;
        }
    },
    assignClassTeacher: async (assignment: { userId: string, classLevel: number, stream: string }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/timetable/assign-teacher`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(assignment)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || 'Failed to assign teacher');
            }
            return res.json();
        } catch (error) {
            console.error('Error assigning teacher:', error);
            throw error;
        }
    },
    unassignClassTeacher: async (data: { classLevel: number, stream: string }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/timetable/unassign-teacher`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('Failed to unassign teacher');
            return res.json();
        } catch (error) {
            console.error('Error unassigning teacher:', error);
            throw error;
        }
    },
    getAllClasses: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/classes`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching classes:', error);
            return [];
        }
    },
    updateClass: async (id: string, classData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/classes/${id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(classData)
            });
            if (!res.ok) throw new Error('Failed to update class');
            return res.json();
        } catch (error) {
            console.error('Error updating class:', error);
            throw error;
        }
    },
    getAllBuses: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/bus/buses`, { headers: getHeaders() });
            return res.json();
        } catch (error) {
            console.error('Error fetching buses:', error);
            return [];
        }
    },
    assignBusToStudent: async (studentId: string, busId: string, dropOffPointId?: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/students/assign-bus`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ studentId, busId, dropOffPointId })
            });
            return res.json();
        } catch (error) {
            console.error('Error assigning bus:', error);
            throw error;
        }
    },
    removeStudentFromBus: async (studentId: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/students/${studentId}/cancel-enrollment`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            return res.json();
        } catch (error) {
            console.error('Error removing student from bus:', error);
            throw error;
        }
    },
    getAssignedBus: async (studentId: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/bus/assigned-bus/${studentId}`, { headers: getHeaders() });
            if (!res.ok) return null;
            return res.json();
        } catch (error) {
            console.error('Error fetching assigned bus:', error);
            return null;
        }
    },
    getBusStudents: async (busId: string): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/bus/students/${busId}`, { headers: getHeaders() });
            const result = await res.json();
            return result.success ? result.data : [];
        } catch (error) {
            console.error('Error fetching bus students:', error);
            return [];
        }
    },
    updateBusStatus: async (busId: string, status: string, alertMessage: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/bus/update-status`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ busId, status, alertMessage })
            });
            if (!res.ok) throw new Error('Failed to update bus status');
            return res.json();
        } catch (error) {
            console.error('Error updating bus status:', error);
            throw error;
        }
    },
    getAllStaff: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/attendance/staff`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching staff members:', error);
            return [];
        }
    },
    markStaffAttendance: async (data: {
        date: string,
        attendance: Record<string, string>,
        term: number,
        academicYear: number
    }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/attendance/staff/mark`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error('Failed to mark staff attendance');
            return res.json();
        } catch (error) {
            console.error('Error marking staff attendance:', error);
            throw error;
        }
    },
    markStudentAttendance: async (data: {
        teacherId: string,
        attendance: { studentId: string, status: string }[],
        term: number,
        academicYear: number
    }): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/attendance/bulk/${data.teacherId}`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({
                    attendance: data.attendance,
                    term: data.term,
                    academicYear: data.academicYear
                })
            });
            if (!res.ok) throw new Error('Failed to mark student attendance');
            return res.json();
        } catch (error) {
            console.error('Error marking student attendance:', error);
            throw error;
        }
    },
    getClassGroups: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/students/class-groups`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching class groups:', error);
            return [];
        }
    },
    getSettings: async (): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/settings/admin`, { headers: getHeaders() });
            if (!res.ok) throw new Error('Failed to fetch settings');
            return res.json();
        } catch (error) {
            console.error('Error fetching admin settings:', error);
            return { canAddResults: false };
        }
    },
    updateSettings: async (settings: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/settings/admin`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(settings)
            });
            if (!res.ok) throw new Error('Failed to update settings');
            return res.json();
        } catch (error) {
            console.error('Error updating admin settings:', error);
            throw error;
        }
    },
    getAllDrivers: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/auth/drivers`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching drivers:', error);
            return [];
        }
    },
    registerDriver: async (driverData: any): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ ...driverData, role: 'bus_driver' })
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to register driver');
            }
            return res.json();
        } catch (error) {
            console.error('Error registering driver:', error);
            throw error;
        }
    },
    getAllTransactions: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/fees/transactions`, { headers: getHeaders() });
            if (!res.ok) return [];
            return res.json();
        } catch (error) {
            console.error('Error fetching transactions:', error);
            return [];
        }
    },
    sendBusReminders: async (term: number, academicYear: number): Promise<any> => {
        const res = await fetch(`${API_URL}/fees/reminders/bus`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ term, academicYear })
        });
        return res.json();
    },
    sendGeneralReminders: async (term: number, academicYear: number, minPercentage: number = 95): Promise<any> => {
        const res = await fetch(`${API_URL}/fees/reminders/general`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ term, academicYear, minPercentage })
        });
        return res.json();
    },
    checkPromiseReminders: async (): Promise<any> => {
        const res = await fetch(`${API_URL}/fees/reminders/promise-check`, {
            method: 'POST',
            headers: getHeaders()
        });
        return res.json();
    },
    setPromiseToPay: async (feeId: string, date: Date): Promise<any> => {
        const res = await fetch(`${API_URL}/fees/set-promise`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ feeId, date })
        });
        return res.json();
    },
    getAllParents: async (): Promise<any[]> => {
        try {
            const res = await fetch(`${API_URL}/auth/parents`, { headers: getHeaders() });
            if (!res.ok) throw new Error('Failed to fetch parents');
            return res.json();
        } catch (error) {
            console.error('Error fetching parents:', error);
            return [];
        }
    },
    progressStudent: async (id: string): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/students/${id}/progress`, {
                method: 'POST',
                headers: getHeaders()
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to progress student');
            }
            return res.json();
        } catch (error) {
            console.error('Error progressing student:', error);
            throw error;
        }
    },
    progressAllStudents: async (): Promise<any> => {
        try {
            const res = await fetch(`${API_URL}/students/students/progressAll`, {
                method: 'POST',
                headers: getHeaders()
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Failed to progress all students');
            }
            return res.json();
        } catch (error) {
            console.error('Error progressing all students:', error);
            throw error;
        }
    }
};
