const mongoose = require('mongoose');

const ClassStreamSchema = new mongoose.Schema({
    classLevel: {
        type: Number,
        required: true,
    },
    stream: {
        type: String,
        required: true,
    }, // e.g., A, B, C
    year: {
        type: Number,
        required: true,
    }, // The academic year
    classTeacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    } // Reference to the teacher responsible for this class/stream
});

module.exports = mongoose.model('ClassStream', ClassStreamSchema);
