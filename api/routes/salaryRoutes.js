const express = require('express');
const { calculateSalaries, addSalary, getAllSalaries, getSalaryById } = require('../controllers/salariesController');
const Salary = require('../models/Salary');


const router = express.Router();

router.get('/calculate-salaries', calculateSalaries);

router.post('/salary/add', addSalary);

router.get('', getAllSalaries);

router.get('/single-salary/:id', getSalaryById)

router.get('/single/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const salary = await Salary.findOne({ userId });

        if (!salary) {
            return res.status(404).json({ message: 'Salary data not found for this user.' });
        }

        res.json(salary);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});


router.post('/:id', async (req, res) => {
    const userId = req.params.id;
    const { salary, advance, saccoLoan, deductions } = req.body;

    try {
        let salaryRecord = await Salary.findOne({ userId });

        if (salaryRecord) {
            // Update existing salary record
            salaryRecord.salary = salary;
            salaryRecord.advance = advance;
            salaryRecord.saccoLoan = saccoLoan;
            salaryRecord.deductions = deductions;
            await salaryRecord.save();
            res.json({ message: 'Salary updated successfully', salaryRecord });
        } else {
            // Create a new salary record
            salaryRecord = new Salary({
                userId,
                salary,
                advance,
                saccoLoan,
                deductions,
            });
            await salaryRecord.save();
            res.json({ message: 'Salary created successfully', salaryRecord });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
