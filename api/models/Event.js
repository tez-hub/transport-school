const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    }, // The user who creates the event (e.g., admin)
    participants: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null, // List of specific users who can participate
        }
    ],
    allowedRoles: {
        type: [String],
        enum: ['admin', 'parent', 'teacher', 'clerk', 'bus_driver', 'student'],
        default: [], // Specify roles that can view or participate in the event
    },
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);
