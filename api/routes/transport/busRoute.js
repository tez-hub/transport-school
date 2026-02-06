const express = require('express');
const { adminProtect } = require('../middleware/authMiddleware');
const { assignBusToStudent, removeStudentFromBus, getAllBuses, getBusById, createBus, getStudentsByBus, getStudentByBus, updateBusLocation, getBusByStudentId, updateBusStatus } = require('../../controllers/transport/busController');

const router = express.Router();

// Route to create a bus (admin only)
router.post('/create-bus', createBus);

// Assign a bus to a student
router.post('/assign-bus', assignBusToStudent);

// Remove a student from the bus upon enrollment cancellation
router.delete('/remove-bus/:studentId', removeStudentFromBus);

// View all buses and their assigned students (admin only)
router.get('/buses', getAllBuses);

// View students assigned to a specific bus
router.get('/buses/:busId', getBusById);

// View students assigned to a specific bus
router.get('/students/:busId', getStudentsByBus);

router.put('/update-location', updateBusLocation);

router.put('/update-status', updateBusStatus);

router.get('/assigned-bus/:studentId', getBusByStudentId);

module.exports = router;
