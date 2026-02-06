const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    category: {
        type: String, // e.g., "Salaries", "Maintenance", "Supplies"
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
        type: String, // Optional field to describe the expense
    }
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);
