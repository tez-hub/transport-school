const express = require('express');
const { protect, parentProtect, adminProtect, authMiddleware } = require('../middleware/authMiddleware');
const {
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent,
    getStudent,
    getStudentById,
    updateProgression,
    updateProgressionForAllStudents,
    getStudentsCount,
    getStudentss,
    getStudentCount,
    getMStudentCount,
    getGenderCounts,
    getMaleCounts,
    getParentStudents,
    getParentsAndStudents,
    getStudentlsCount,
    getStudentByClass,
    getParentsAndStudentsWithId,
    getStudentByClassLevel,
    getClassGroups
} = require('../controllers/studentController');
const { assignBusToStudent, cancelEnrollment } = require('../controllers/busController');
const Student = require('../models/Student');

const router = express.Router();

router.get('/class-groups', protect, getClassGroups);

router.route('/')
    .get(
        // adminProtect, 
        getStudents)
    .post(protect, addStudent);

router.route('/:id')
    .get(getStudentById)
    .put(protect, updateStudent)
    .delete(protect, deleteStudent);

router.get('/student-count', getStudentss);

// Route to get the number of students
router.get('/students/count', getStudentCount);
router.get('/student/counts', getStudentsCount);
router.get('/student/tez', getStudentlsCount)
router.get('/student/get-Mcount', getMStudentCount);

router.get('/st', getStudents)

// router.get('/male-counts', getMStudentCount)

// .get(getStudentsCount)

// Route to update student progression (class and term)
router.post('/students/:id/progress', adminProtect, updateProgression);

// Route to update progression for all students
router.post('/students/progressAll', adminProtect, updateProgressionForAllStudents);


// Assign a bus to a student
router.post('/students/assign-bus', adminProtect, assignBusToStudent);

// Cancel student enrollment
router.delete('/students/:studentId/cancel-enrollment', cancelEnrollment);

router.get('/gender-counts', getGenderCounts);

router.get('/m-counts', protect, getMStudentCount);

router.get('/male/counts', getMaleCounts)

router.get('/student/by-class/:classLevel/:stream', getStudentByClass)

router.get('/student/by-class-level/:classLevel', getStudentByClassLevel)

router.get('/male-countss', async (req, res) => {
    try {
        const parents = await Student.find();
        // const parents = await User.find()
        res.json(parents);
    } catch (error) {
        console.log("error")
        res.status(500).json({ message: 'Server' });
    }
});


// Assuming you are using Mongoose
router.get('/count-of-males', async (req, res) => {
    try {
        const maleStudentsCount = await Student.countDocuments({ gender: 'M' });
        res.json({ count: maleStudentsCount });
    } catch (error) {
        console.error("Error fetching: ", error)
        res.status(500).json({ error: "Error fetching male student count" });
    }
});

router.get('/parent-with-student', async (req, res) => {
    try {
        // Find all users who are parents
        const parents = await User.find()
        // .select('firstName lastName phone email') // Select only relevant parent fields
        // .lean(); // Convert mongoose documents to plain JavaScript objects

        // // For each parent, find their students
        // const parentsWithStudents = await Promise.all(parents.map(async parent => {
        //     const students = await Student.find({ parent: parent._id }).select('name classLevel stream');
        //     return {
        //         ...parent,
        //         students
        //     };
        // }));
        // timetable
        res.json(parents);
    } catch (error) {
        console.error(error);
        console.log(error)
        res.status(500).json({ message: 'Server errottr' });
    }
})

router.get('/student/student-parent', protect, parentProtect, getParentStudents)

router.get('/student/parents-with-students', getParentsAndStudents);
router.get('/student/parents-with-students/:parentId', getParentsAndStudentsWithId)

module.exports = router;
