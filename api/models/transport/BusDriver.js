const mongoose = require('mongoose');

// Create BusDriver Schema that references User
const busDriverSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    licenseNumber: {
        type: String,
        required: true,
        unique: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    assignedBus: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bus'
    }
}, {
    timestamps: true
});

const BusDriver = mongoose.model('BusDriver', busDriverSchema);

module.exports = BusDriver;
