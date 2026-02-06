const Fees = require('../models/Fees');
const Settings = require('../models/Settings');
const AdminSetting = require('../models/AdminSetting');

// Admin controller to set the current term
exports.setCurrentTerm = async (req, res) => {
    const { term, year } = req.body;

    try {
        const settings = await Settings.findOne();
        if (!settings) {
            const newSettings = new Settings({ currentTerm: term, currentYear: year });
            await newSettings.save();
        } else {
            settings.currentTerm = term;
            settings.currentYear = year;
            await settings.save();
        }
        res.status(200).json({ message: 'Current term updated successfully', term, year });
    } catch (error) {
        console.error('Error setting current term:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Admin controller to update the current term and year
exports.updateCurrentTerm = async (req, res) => {
    const { term, year } = req.body;

    try {
        // Find the settings document (assuming there is only one)
        const settings = await Settings.findOne();

        if (!settings) {
            // If no settings document exists, create a new one
            const newSettings = new Settings({ currentTerm: term, currentYear: year });
            await newSettings.save();
            res.status(201).json({ message: 'Current term and year created successfully', term, year });
        } else {
            // Update the existing settings
            settings.currentTerm = term;
            settings.currentYear = year;
            await settings.save();
            res.status(200).json({ message: 'Current term and year updated successfully', term, year });
        }
    } catch (error) {
        console.error('Error updating current term and year:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Get current term from settings
exports.getCurrentTerm = async (req, res) => {
    try {
        const settings = await Settings.findOne();
        if (!settings) {
            return res.status(404).json({ message: 'No settings found' });
        }
        res.status(200).json({ term: settings.currentTerm, year: settings.currentYear });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


// const Fee = require('../models/Fee');

// Get the current balance for a student
exports.getCurrentBalance = async (req, res) => {
    const { studentId } = req.params;

    // Get current term and year based on the date
    const { term, year } = getCurrentTerm();

    try {
        // Find the fee record for the current term
        const fee = await Fees.findOne({ student: studentId, term, year });

        if (!fee) {
            return res.status(404).json({ message: 'No fee record found for the current term' });
        }

        // Calculate the balance
        const totalPaid = fee.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = fee.totalFee + fee.rolloverBalance - totalPaid;

        res.status(200).json({ studentId, balance, term, year });
    } catch (error) {
        console.error('Error fetching current balance:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Helper function to get current term and year
// function getCurrentTerm() {
//     const today = new Date();
//     const month = today.getMonth() + 1;

//     if (month >= 1 && month <= 4) {
//         return { term: 1, year: today.getFullYear() };
//     } else if (month >= 5 && month <= 8) {
//         return { term: 2, year: today.getFullYear() };
//     } else {
//         return { term: 3, year: today.getFullYear() };
//     }
// }
// Admin Settings Controllers

exports.getAdminSettings = async (req, res) => {
    try {
        let settings = await AdminSetting.findOne();
        if (!settings) {
            settings = await AdminSetting.create({ canAddResults: false });
        }
        res.status(200).json(settings);
    } catch (error) {
        console.error('Error fetching admin settings:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateAdminSettings = async (req, res) => {
    const { canAddResults } = req.body;
    try {
        let settings = await AdminSetting.findOne();
        if (!settings) {
            settings = new AdminSetting({ canAddResults });
        } else {
            settings.canAddResults = canAddResults;
        }
        await settings.save();
        res.status(200).json(settings);
    } catch (error) {
        console.error('Error updating admin settings:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
