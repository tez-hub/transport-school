
const express = require('express');
const router = express.Router();
const receiptController = require('../controllers/receiptController');

router.post('/', receiptController.createReceipt);
router.get('/receipts/:receiptNumber', receiptController.getReceiptByNumber);
router.get('/receipts/student/:studentId', receiptController.getReceiptsByStudent);
router.delete('/receipts/:receiptNumber', receiptController.deleteReceipt);

module.exports = router;
