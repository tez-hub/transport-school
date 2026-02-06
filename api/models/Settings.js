const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    currentTerm: {
        type: Number,
        default: 1
    },
    currentYear: {
        type: Number,
        default: new Date().getFullYear()
    }
});

module.exports = mongoose.model('Settings', settingsSchema);
