const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
    busNumber: {
        type: String,
        required: true
    },
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BusDriver'
    },
    capacity: {
        type: Number,
        required: true
    },
    currentLocation: {
        type: { lat: Number, lng: Number }, // Latitude and Longitude
        default: null
    },
    assignedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId, ref: 'Student',
            required: false
        }
    ],
    status: {
        type: String,
        enum: ['Active', 'Broken Down', 'Delayed', 'Maintenance'],
        default: 'Active'
    },
    alertMessage: {
        type: String,
        default: ''
    }
});

const Bus = mongoose.model('Bus', busSchema);

module.exports = Bus;
