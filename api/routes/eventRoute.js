const express = require('express');
const { getEventsForUser, createEvent } = require('../controllers/eventController');
const { authenticate, protect } = require('../middleware/authMiddleware'); // Assuming you have an authentication middleware

const router = express.Router();

// Route for creating a new event
router.post('/create', protect, createEvent);

// Route for getting events for the logged-in user
router.get('/', protect, getEventsForUser);

module.exports = router;
