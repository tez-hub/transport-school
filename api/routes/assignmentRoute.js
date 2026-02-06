const express = require('express');
const router = express.Router();

const { 
    createAssignment, 
    getAssignmentsByClass, 
    getAssignmentById, 
    updateAssignment, 
    deleteAssignment 
} = require('../controllers/assignmentController');
const { protect, adminProtect } = require('../middleware/authMiddleware');

// Route to create an assignment (admin only)
router.post('/', protect, adminProtect, createAssignment);
router.get('/:classId', protect, getAssignmentsByClass); // Get assignments for a specific class
router.get('/:assignmentId', protect, getAssignmentById); // Get assignment by ID
router.put('/:assignmentId', protect, adminProtect, updateAssignment); // Update assignment by ID
router.delete('/:assignmentId', protect, adminProtect, deleteAssignment); // Delete assignment by ID

module.exports = router; // Export the router for use in the main app file