const express = require('express');
const router = express.Router();
const {
    markAttendance,
    getAttendance,
    updateAttendance,
    getClassAttendance,
    markBulkAttendance,
    getAttendancePercentage,
    getSchoolAttendancePercentage,
    getAttendancePercentagePerDay,
    getStudentAttendance,
    getClassAttendanceRecord,
    getAllStaff,
    markStaffBulkAttendance,
    getStaffAttendancePercentage
} = require('../controllers/attendanceController');

// Staff Attendance Routes
router.get('/staff', getAllStaff);
router.post('/staff/mark', markStaffBulkAttendance);
router.get('/staff/attendance-percentage', getStaffAttendancePercentage);

// Mark attendance
router.post('/attendance', markAttendance);

// Get attendance for a student
router.get('/attendance/:studentId', getAttendance);

// Update attendance for a specific date
router.put('/attendance/:studentId', updateAttendance);

// Get attendance for a class or all students
router.get('/class-attendance', getClassAttendance);

const { protect } = require('../middleware/authMiddleware');

// Bulk mark attendance for students
router.post('/bulk/:teacherId', protect, markBulkAttendance);

// Attendance stats
router.get('/attendance-percentage', getAttendancePercentage);
router.get('/school/attendance-percentage', getSchoolAttendancePercentage);
router.get('/school/attendance-percentage-per-day', getAttendancePercentagePerDay);

// Student specific attendance
router.get('/student/:id/attendance', getStudentAttendance);

router.get('/class/attendance/:classLevel/:stream', getClassAttendanceRecord);

module.exports = router;
