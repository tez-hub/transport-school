const express = require('express');
const { protect, adminProtect } = require('../middleware/authMiddleware');
const { sendBulkSms, sendPushAlert, getNotifications, deleteNotification } = require('../controllers/communicationController');

const router = express.Router();

router.get('/notifications', protect, getNotifications);
router.post('/bulk-sms', protect, adminProtect, sendBulkSms);
router.post('/push-alert', protect, sendPushAlert);
router.delete('/notifications/:id', protect, deleteNotification);

module.exports = router;
