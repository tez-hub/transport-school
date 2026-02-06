const express = require('express');
const router = express.Router();
const { createAnnouncement, getAnnouncementsForUser } = require('../controllers/announcementController');
const { protect, adminProtect } = require('../middleware/authMiddleware');
// const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');

// Route to create an announcement (admin only)
router.post('/create', protect, adminProtect, createAnnouncement);

// Route to get announcements for the authenticated user
router.get('/', protect, getAnnouncementsForUser);

module.exports = router;
