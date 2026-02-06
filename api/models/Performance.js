const mongoose = require('mongoose');

const PerformanceSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    term: {
        type: String,
        required: true,
    },
    classLevel: {
        type: String,
        required: true,
    },
    academicYear: {
        type: String,
        required: true,
    },
    examType: {
        type: String,
        required: true,
        default: 'Final Exam'
    },
    subjects: [
        {
            subject: {
                type: String,
                required: true,
            },
            score: {
                type: Number,
                required: true,
            },
            expectation: {
                type: String,
                required: true,
            }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('Performance', PerformanceSchema);

