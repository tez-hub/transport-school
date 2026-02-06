

const express = require('express');
const router = express.Router();
const { addPayment, getFeeBalance, createFee, getClassFees, payFees, getFees, getFeesWithBalances, sendFeeReminders, sendFeeReminder, checkFeeBalances, notifyParentOfFeeBalance, getStudentPayments, getStudentFeeHistory, getTotalAmountPaid, getTotalCollections, getTotalCollectionsByTermAndYear, getAllPayments, sendBusFeeReminders, sendGeneralPercentageReminders, checkPromiseReminders, setPromiseToPay } = require('../controllers/feesController');
const Class = require('../models/Class');
const Fee = require('../models/Fees');
const Fees = require('../models/Fees');


router.post('/set-fee', createFee)
router.get('/class-fees', getClassFees)
router.post('/class-fees/update', createFee)

router.post('/pay-fees', payFees)

router.get('/status', getFees)


router.get('/balance/:studentId/:classLevel/:term/:academicYear', getFeesWithBalances);

router.get('/transactions', getAllPayments);

router.get('/total-paid/:studentId/:term/:academicYear', getTotalAmountPaid);

// Route to add a payment installment
router.post('/add-payment', addPayment);

// Route to get the fee balance for a student
router.get('/balance', getFeeBalance);

router.post('/reminders/:classLevel/:term/:year', sendFeeReminder)

router.post('/fee-reminders', sendFeeReminders)

router.get('/students-with-fees/:classLevel/:term/:academicYear', checkFeeBalances)

router.post('/notify-parent/:studentId', notifyParentOfFeeBalance);

// router.get("/fees/get-student-payments/")
router.get('/payments/:studentId/:classLevel/:term/:academicYear', getStudentPayments);

// Route to get a specific student's full fee history across all terms and academic years
router.get('/s/student/:studentId/fee-history', getStudentFeeHistory);

router.get('/total-collections', getTotalCollections);

router.get('/collections', getTotalCollectionsByTermAndYear);

router.post('/reminders/bus', sendBusFeeReminders);
router.post('/reminders/general', sendGeneralPercentageReminders);
router.post('/reminders/promise-check', checkPromiseReminders); // Admin triggers this check
router.post('/set-promise', setPromiseToPay);

// Route to create a new Fee
router.post('/', async (req, res) => {
    try {
        const { student, className, classYear, term, year, payments, dueDate } = req.body;

        // Fetch the class based on name and year
        const classInfo = await Class.findOne({ name: className, year: classYear });
        if (!classInfo) return res.status(404).send('Class not found for the specified year');

        // Find the fee for the given term
        const termFee = classInfo.fees.find(fee => fee.term === term);
        if (!termFee) return res.status(404).send('Fee for this term not found');

        // Create the fee document with the calculated totalFee
        const fee = new Fees({
            student,
            class: classInfo._id,
            term,
            year,
            totalFee: termFee.amount, // Set the total fee based on class and term
            payments,
            dueDate
        });

        await fee.save();
        res.status(201).send(fee);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// router.get('/fees/total-paid/:studentId/:term/:academicYear', getTotalAmountPaid);




module.exports = router;



// POST /api/fees/add-payment
// Content-Type: application/json

// {
//     "studentId": "60d5c48e2c8e4e024876f98d",
//     "feeId": "60d5c5902c8e4e024876f98e",
//     "amount": 5000
// }



// GET /api/fees/balance?studentId=60d5c48e2c8e4e024876f98d&term=1&year=2024


// getFees