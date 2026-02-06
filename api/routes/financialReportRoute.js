const express = require('express');
const router = express.Router();
// const financialReportController = require('../controllers/financialReportController');
const financialReportController = require('../controllers/financialReportController')

// CRUD routes
router.post('/create', financialReportController.createReport);    // Create a report
router.get('/', financialReportController.getAllReports);          // Get all reports
router.get('/:id', financialReportController.getReportById);       // Get a single report by ID
router.put('/:id', financialReportController.updateReport);        // Update a report by ID
router.delete('/:id', financialReportController.deleteReport);     // Delete a report by ID

module.exports = router;
