


const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    classLevel: {
        type: Number,
        required: true
    },
    stream: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Teacher', TeacherSchema);

