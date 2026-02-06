const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
    classLevel: {
        type: Number,
        required: true
    }, 
    stream: {
        type: String,
    },
    day: {
        type: String,
        required: true
    },
    term: {
        type: Number,
        required: true
    },
    schedule: [
        {
            subject: {
                type: String,
                required: true
            },
            startTime: {
                type: String,
                required: true
            },
            endTime: {
                type: String,
                required: true
            },
            teacher: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            }
        }
    ]
});

module.exports = mongoose.model('Timetable', timetableSchema);
