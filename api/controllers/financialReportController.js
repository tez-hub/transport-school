const FinancialReport = require('../models/FinacialReport');

// CREATE Financial Report
exports.createReport = async (req, res) => {
  try {
    const { title, description, amount, createdBy } = req.body;
    const newReport = await FinancialReport.create({
      title,
      description,
      amount,
      createdBy,  // assuming req.user is populated via authentication middleware
    });
    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ Financial Reports
exports.getAllReports = async (req, res) => {
  try {
    const reports = await FinancialReport.find().populate('createdBy', 'email firstName lastName'); // Fetch related user data
    console.log(reports)
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ Single Financial Report
exports.getReportById = async (req, res) => {
  try {
    const report = await FinancialReport.findById(req.params.id).populate('createdBy', 'firstName lastName email');
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE Financial Report
exports.updateReport = async (req, res) => {
  try {
    const report = await FinancialReport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE Financial Report
exports.deleteReport = async (req, res) => {
  try {
    const report = await FinancialReport.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.status(200).json({ message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
