const mongoose = require('mongoose');

const SalarySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    salary: {
        type: Number,
        required: true,
    },
    advance: {
        type: Number,
        default: 0, // Advance payment, if any
    },
    saccoLoan: {
        type: Number,
        default: 0, // Sacco or loan payment, if any
    },
    deductions: {
        shif: { type: Number, default: 0 }, // SHIF deduction (2.75%)
        nssfEmployee: { type: Number, default: 0 }, // NSSF employee deduction (6%)
        nssfEmployer: { type: Number, default: 0 }, // NSSF employer contribution (6%)
        housingLevyEmployee: { type: Number, default: 0 }, // Housing levy employee (1.5%)
        housingLevyEmployer: { type: Number, default: 0 }, // Housing levy employer (1.5%)
        paye: { type: Number, default: 0 }, // PAYE (to be calculated)
    },
    paymentDetails: {
        month: {
            type: String, // "January", "February", etc.
            required: true,
        },
        datePaid: {
            type: Date,
            default: null, // Will be set when the salary is paid
        },
        status: {
            type: String,
            enum: ['paid', 'pending', 'failed'], // You can have more statuses depending on your use case
            default: 'pending', // Default status when salary is not yet paid
        },
    },
}, { timestamps: true });

module.exports = mongoose.model('Salary', SalarySchema);
