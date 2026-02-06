const express = require('express');
const { 
    createSubmission, 
    getSubmissionsByAssignment, 
    gradeSubmission, 
    // getSubmissionsByAssignment, 
    getSubmissionsByStudent, 
    getAllSubmissions
} = require('../controllers/submissionController');
const { protect, parentProtect, adminProtect, authMiddleware, protectAdminTeacher } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createSubmission); // Create a new submission
router.get('/', protect, getAllSubmissions); // Get all submissions
// router.get('/:assignmentId', protect, protectAdminTeacher, getSubmissionsByAssignment); // Get submissions for a specific assignment
// router.put('/:submissionId/grade', protect, gradeSubmission); // Grade a submission
// router.get('/student/:studentId', protect, getSubmissionsByStudent); // Get submissions by student

module.exports = router;  // Export the router for use in the main app file
