const mongoose = require('mongoose');

const AnnouncementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    }, // The user who sends the announcement (e.g., admin)
    recipients: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null, // List of specific users who should see this announcement
        }
    ],
    recipientRoles: {
        type: [String],
        enum: ['admin', 'parent', 'teacher', 'clerk', 'bus_driver', 'student'],
        default: [], // Specify roles that should see this announcement
    },
}, { timestamps: true });

module.exports = mongoose.model('Announcement', AnnouncementSchema);
