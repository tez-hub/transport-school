const express = require('express');
const { protect, parentProtect, adminProtect } = require('../middleware/authMiddleware');
const { getAllPerformances, addPerformance, getPerformanceById, getPerformanceByStudentId, getPerformances, updatePerformance, getPerformanceByStudentAndId, addBulkPerformance } = require('../controllers/performanceController');

const router = express.Router();

router.get('/perf', getPerformances)

router.post('/bulk', protect, addBulkPerformance);

router.route('/')
    .get(protect, getAllPerformances)

// STUDENT ID 
router.post('/:id', addPerformance)
// .post(protect, addPerformance);

router.route('/:id')
    .get(protect, getPerformanceById)
// .put(protect, updateStudent)
// .delete(protect, deleteStudent);

router.get('/student/:studentId', getPerformanceByStudentId)

router.get('/performances/:studentId/:performanceId', getPerformanceByStudentAndId)

router.put('/performances/:studentId/:performanceId', updatePerformance);



module.exports = router;
