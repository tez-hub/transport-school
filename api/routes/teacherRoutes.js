const express = require('express');
const router = express.Router();
const {
    getAllTeachers,
    getTeacherById,
    getLimitedTeachers,
    getStudentsByTeacherId,
    getTeacherByClass,
    getTeacherByUserId,
    getTeacherDashboardStats,
    createTeacher
} = require('../controllers/teacherController');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
const { assignClassTeacher } = require('../controllers/timetableController');

// Get all teachers
router.get('/', getAllTeachers);

// Create a new teacher (Recruit)
router.post('/', createTeacher);

// Get teacher dashboard stats
router.get('/dashboard-stats', protect, getTeacherDashboardStats);

// Get teacher by ID
router.get('/:teacherId', getTeacherById);
router.get('/teachers/limited', getLimitedTeachers);



// Mark teacher attendance
router.post('/attendance/teacher/:id', async (req, res) => {
    const { status, term, academicYear } = req.body;
    const teacherId = req.params.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        // Check for existing record today
        const alreadyMarked = teacher.attendance.some(record =>
            record.date.toISOString().split('T')[0] === today
        );

        if (alreadyMarked) {
            return res.status(400).json({ message: 'Attendance already marked for today' });
        }

        // Add attendance entry for the teacher
        teacher.attendance.push({
            date: new Date(),
            status,
            term,
            academicYear
        });
        await teacher.save();

        res.status(200).json({ message: 'Attendance marked successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});


router.get('/attendance/teacher/:id/percentage', async (req, res) => {
    const teacherId = req.params.id;

    try {
        const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const totalDays = teacher.attendance.length;
        const presentDays = teacher.attendance.filter(entry => entry.status === 'Present').length;

        const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        res.status(200).json({ attendancePercentage });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// ASSIGN CLASS TO A TEACHER
router.post('/assign/class', assignClassTeacher);

// GET STUDENTS BY THEIR CLASS TEACHER
router.get('/teachers/:teacherId/students', getStudentsByTeacherId);

// GET TEACHER BY CLASS
router.get('/teacher/by-class/:classLevel/:stream', getTeacherByClass);

// GET TEACHER BY USER ID
router.get('/teacher/user/:user', getTeacherByUserId);


module.exports = router;
