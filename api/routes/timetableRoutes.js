const express = require('express');
const { createTimetable, getTimetableByClass, getTimetableByTeacher, getTimetableByClassAndStream, getLessonsForToday, getLessonsAndClassesForToday, getTotalTeachingTime, assignClassTeacher, unassignClassTeacher } = require('../controllers/timetableController');

const router = express.Router();


// Create a timetable
router.post('/', createTimetable);

// Get timetable by class level
router.get('/class/:classLevel', getTimetableByClass);

router.get('/per-class-stream/:classLevel/:stream', getTimetableByClassAndStream);

router.get('/teacher/:teacherId/lessons/today', getLessonsForToday);


router.get('/teacher/:teacherId/lessons-classes/today', getLessonsAndClassesForToday);

router.get('/teacher/teaching-time/:teacherId', getTotalTeachingTime)


// Get timetable by teacher ID
router.get('/teacher/:teacherId', getTimetableByTeacher);

router.post('/assign-teacher', assignClassTeacher);
router.post('/unassign-teacher', unassignClassTeacher);

module.exports = router;
