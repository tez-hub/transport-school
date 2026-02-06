const mongoose = require('mongoose');

const financialReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  amount: { type: Number, required: true },
  reportDate: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // User reference
});

module.exports = mongoose.model('FinancialReport', financialReportSchema);
