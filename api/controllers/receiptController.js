
// const Receipt = require("../models/Receipt");


// exports.createReceipt = async (req, res) => {
//   try {
//     const { receiptNumber, studentId, studentName, classLevel, term, paymentDate, amountPaid, totalPaid, balance } = req.body;

//     const receipt = new Receipt({
//       receiptNumber,
//       studentId,
//       studentName,
//       classLevel,
//       term,
//       paymentDate,
//       amountPaid,
//       totalPaid,
//       balance
//     });

//     await receipt.save();
//     res.status(201).json({ message: 'Receipt created successfully', receipt });
//   } catch (error) {
//     res.status(500).json({ message: 'Error creating receipt', error });
//   }
// };


const Receipt = require('../models/Receipt');
const Fees = require('../models/Fees');

exports.createReceipt = async (req, res) => {
  try {
    const { receiptNumber, studentId, studentName, classLevel, term, paymentDate, amountPaid, totalPaid, balance } = req.body;

    // Find the fee record for the student
    const feeRecord = await Fees.findOne({ student: studentId, classLevel, term });

    if (!feeRecord) {
      return res.status(404).json({ message: 'Fee record not found' });
    }

    // Get itemized payments from the fee record
    const itemizedPayments = await feeRecord.getItemizedPayments();

    const receipt = new Receipt({
      receiptNumber,
      studentId,
      studentName,
      classLevel,
      term,
      paymentDate,
      amountPaid,
      totalPaid,
      balance,
      itemizedPayments // Include itemized payment details
    });

    await receipt.save();
    res.status(201).json({ message: 'Receipt created successfully', receipt });
  } catch (error) {
    res.status(500).json({ message: 'Error creating receipt', error });
  }
};



exports.getReceiptByNumber = async (req, res) => {
    try {
      const { receiptNumber } = req.params;
      const receipt = await Receipt.findOne({ receiptNumber });
  
      if (!receipt) {
        return res.status(404).json({ message: 'Receipt not found' });
      }
  
      res.status(200).json(receipt);
    } catch (error) {
      res.status(500).json({ message: 'Error retrieving receipt', error });
    }
};


exports.getReceiptsByStudent = async (req, res) => {
    try {
      const { studentId } = req.params;
      const receipts = await Receipt.find({ studentId });
  
      if (!receipts || receipts.length === 0) {
        return res.status(404).json({ message: 'No receipts found for this student' });
      }
  
      res.status(200).json(receipts);
    } catch (error) {
      res.status(500).json({ message: 'Error retrieving receipts', error });
    }
};



exports.deleteReceipt = async (req, res) => {
    try {
      const { receiptNumber } = req.params;
      const receipt = await Receipt.findOneAndDelete({ receiptNumber });
  
      if (!receipt) {
        return res.status(404).json({ message: 'Receipt not found' });
      }
  
      res.status(200).json({ message: 'Receipt deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Error deleting receipt', error });
    }
};
  
  
  