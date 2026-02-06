
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const feeItemSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    }
});

const classFeeSchema = new Schema({
    classLevel: {
        type: Number,
        required: true
    },
    term: {
        type: Number,
        required: true
    },
    academicYear: {
        type: Number,
        required: true
    },
    items: [feeItemSchema], // Array of fee items with name and amount
});

classFeeSchema.virtual('totalFee').get(function () {
    return this.items.reduce((total, item) => total + item.amount, 0);
});

module.exports = mongoose.model('ClassFee', classFeeSchema);

