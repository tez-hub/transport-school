const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    classLevel: {
        type: Number,
        required: true,
        min: -2,
        max: 9
    },
    stream: {
        type: String,
        required: true,
    }, // e.g., A, B, C
    term: {
        type: Number,
        required: true,
    },
    academicYear: {
        type: String,
        required: true,
    },
    gender: {
        type: String,
        enum: ['M', 'F'],
        required: true,
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    attendance: [
        {
            date: { type: Date, default: Date.now },
            status: { type: String, enum: ['Present', 'Absent', 'Late'], default: 'Absent' },
            term: { type: Number },
            academicYear: { type: Number }
        }
    ],
    performance: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Perfomance'
        }
    ],
    busEnrolled: {
        type: Boolean,
        default: false
    },
    transportPaid: {
        type: Boolean,
        default: false
    },
    alumniStatus: {
        type: Boolean,
        default: false
    }, // Always true for alumni
    dropOffPoint: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'DropOffPoint',
        required: function () {
            return this.busEnrolled;
        }
    },
    bus: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bus',
        default: null
    },
    admissionNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    dob: {
        type: Date
    },
    medicalReport: {
        type: String
    },
    bloodGroup: {
        type: String
    },
    allergies: {
        type: String
    },
    // Update locations
    pickupLocation: {
        type: { lat: Number, lng: Number }, // Latitude and Longitude
        required: function () {
            return this.busEnrolled;
        }
    },
    dropoffLocation: {
        type: { lat: Number, lng: Number },
        required: function () {
            return this.busEnrolled;
        }
    }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
