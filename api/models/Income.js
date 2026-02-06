const mongoose = require('mongoose');

const IncomeSchema = new mongoose.Schema({
    source: {
        type: String, // e.g., "Tuition Fees", "Donations"
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    description: {
        type: String, // Optional field to describe the source
    }
}, { timestamps: true });

module.exports = mongoose.model('Income', IncomeSchema);
