const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController'); // Adjust the path as needed

// Get all classes
router.get('/classes', classController.getClassDetails);

// Create a new class
router.post('/classes', classController.createClass);

// Update an existing class
router.put('/classes/:id', classController.updateClass);

module.exports = router;
