

// const mongoose = require('mongoose');

// const receiptSchema = new mongoose.Schema({
//   receiptNumber: { type: String, required: true, unique: true },
//   studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
//   studentName: { type: String, required: true },
//   classLevel: { type: String, required: true },
//   term: { type: String, required: true },
//   paymentDate: { type: Date, required: true },
//   amountPaid: { type: Number, required: true },
//   totalPaid: { type: Number, required: true },
//   balance: { type: Number, required: true }
// }, { timestamps: true });

// const Receipt = mongoose.model('Receipt', receiptSchema);

// module.exports = Receipt;


const mongoose = require('mongoose');

const itemizedPaymentSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Item name (e.g., tuition, bus fee)
  totalAmount: { type: Number, required: true }, // Total amount for the item
  amountPaid: { type: Number, required: true }, // Amount paid for the item
  balance: { type: Number, required: true } // Remaining balance for the item
});

const receiptSchema = new mongoose.Schema({
  receiptNumber: { type: String, required: true, unique: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  studentName: { type: String, required: true },
  classLevel: { type: String, required: true },
  term: { type: String, required: true },
  paymentDate: { type: Date, required: true },
  amountPaid: { type: Number, required: true },
  totalPaid: { type: Number, required: true },
  balance: { type: Number, required: true },
  itemizedPayments: [itemizedPaymentSchema] // Array of itemized payment details
}, { timestamps: true });

const Receipt = mongoose.model('Receipt', receiptSchema);

module.exports = Receipt;

