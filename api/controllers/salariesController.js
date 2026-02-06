const User = require('../models/User'); // Adjust the path to your User model
const Salary = require('../models/Salary'); // Adjust the path to your Salary model
const { calculateSalary } = require('../utils/salaryUtils'); // Path to the salary calculation function

// Controller to calculate salaries for teachers, clerks, and admins
const calculateSalaries = async (req, res) => {
    try {
        // Find users with roles of 'teacher', 'clerk', or 'admin'
        const users = await User.find({ role: { $in: ['teacher', 'clerk', 'admin'] } })
            .populate('salary') // Populate the salary field with the Salary model data
            .exec();

        if (!users.length) {
            return res.status(404).json({ message: 'No teachers, clerks, or admins found' });
        }

        const salaryCalculations = await Promise.all(users.map(async (user) => {
            // Retrieve salary record for the user
            const salaryRecord = await Salary.findOne({ user: user._id });

            if (!salaryRecord) {
                return {
                    userId: user._id,
                    name: `${user.firstName} ${user.lastName}`,
                    message: 'Salary record not found'
                };
            }

            // Calculate net salary using the calculateNetSalary function
            const salaryData = calculateSalary(
                salaryRecord.salary,
                salaryRecord.advance,
                salaryRecord.saccoLoan
            );

            console.log(salaryData)

            return {
                userId: user._id,
                name: `${user.firstName} ${user.lastName}`,
                role: user.role,
                grossSalary: salaryData.grossSalary,
                netSalary: salaryData.netSalary,
                deductions: salaryData.deductions,
                totalEmployerContributions: salaryData.totalEmployerContributions
            };
        }));

        return res.status(200).json(salaryCalculations);
    } catch (error) {
        console.error("Error calculating salaries:", error);
        return res.status(500).json({ message: 'Error calculating salaries', error });
    }
};



// const addSalary = async (req, res) => {
//     const { userId, salary, advance = 0, saccoLoan = 0 } = req.body;

//     // Helper function to calculate salary details
//     const calculateNetSalary = (grossSalary, advance, saccoLoan) => {
//         const SHIF = grossSalary * 0.0275;
//         const NSSF_EMPLOYEE = Math.min(grossSalary * 0.06, 2160);
//         const NSSF_EMPLOYER = Math.min(grossSalary * 0.06, 2160);
//         const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;
//         const HOUSING_LEVY_EMPLOYER = grossSalary * 0.015;

//         let paye = 0;
//         let taxableIncome = grossSalary - 24000; // Deduct minimum taxable income
//         if (taxableIncome > 0) {
//             const brackets = [
//                 { limit: 8333, rate: 0.25 },
//                 { limit: 467667, rate: 0.30 },
//                 { limit: 300000, rate: 0.325 },
//                 { limit: Infinity, rate: 0.35 },
//             ];

//             paye = 24000 * 0.10; // Apply 10% for the first KES 24,000
//             for (const bracket of brackets) {
//                 if (taxableIncome <= bracket.limit) {
//                     paye += taxableIncome * bracket.rate;
//                     break;
//                 } else {
//                     paye += bracket.limit * bracket.rate;
//                     taxableIncome -= bracket.limit;
//                 }
//             }
//             paye -= 2400; // Personal relief
//             paye = Math.max(paye, 0); // Ensure no negative PAYE
//         }

//         const totalDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;
//         const netSalary = grossSalary - totalDeductions;

//         return {
//             grossSalary,
//             netSalary,
//             deductions: {
//                 shif: SHIF.toFixed(2),
//                 nssfEmployee: NSSF_EMPLOYEE.toFixed(2),
//                 housingLevyEmployee: HOUSING_LEVY_EMPLOYEE.toFixed(2),
//                 paye: paye.toFixed(2),
//                 nssfEmployer: NSSF_EMPLOYER.toFixed(2),
//                 housingLevyEmployer: HOUSING_LEVY_EMPLOYER.toFixed(2),
//             },
//             totalEmployerContributions: {
//             },
//         };
//     };

//     try {
//         // Validate input fields
//         if (!userId || !salary) {
//             return res.status(400).json({ message: 'User ID and salary are required.' });
//         }

//         // Check if the user exists and is eligible for a salary
//         const user = await User.findById(userId);
//         if (!user || !['teacher', 'clerk', 'admin'].includes(user.role)) {
//             return res.status(404).json({ message: 'User not found or not eligible for a salary.' });
//         }

//         // Check if a salary record already exists for this user
//         const existingSalary = await Salary.findOne({ user: userId });
//         if (existingSalary) {
//             return res.status(400).json({ message: 'Salary record already exists for this user.' });
//         }

//         // Calculate deductions and net salary
//         const salaryDetails = calculateNetSalary(salary, advance, saccoLoan);

//         // Create the salary record
//         const newSalary = new Salary({
//             user: userId,
//             salary: salaryDetails.grossSalary,
//             netSalary: salaryDetails.netSalary,
//             deductions: salaryDetails.deductions,
//             employerContributions: salaryDetails.totalEmployerContributions,
//             advance,
//             saccoLoan,
//             paymentDetails: {
//                 month: new Date().toLocaleString('default', { month: 'long' }),
//                 status: 'pending', // Default status
//                 datePaid: new Date()
//             },
//         });

//         // Save the new salary record
//         await newSalary.save();

//         // Optionally, link the salary record to the user
//         await User.findByIdAndUpdate(userId, { salary: newSalary._id });

//         // Populate the user details in the response
//         const populatedSalary = await newSalary.populate('user', 'firstName lastName email phone role');
//         console.log(populatedSalary)

//         return res.status(201).json({
//             message: 'Salary record added successfully.',
//             salary: populatedSalary,
//         });
//     } catch (error) {
//         console.error('Error adding salary:', error);
//         return res.status(500).json({ message: 'Internal server error', error });
//     }
// };


const addSalary = async (req, res) => {
    const { userId, salary, advance = 0, saccoLoan = 0, status = 'pending' } = req.body;

    // Helper function to calculate salary details
    // const calculateNetSalary = (grossSalary, advance, saccoLoan) => {
    //     const SHIF = grossSalary * 0.0275;
    //     const NSSF_EMPLOYEE = Math.min(grossSalary * 0.06, 2160);
    //     const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015;

    //     let paye = 0;
    //     let taxableIncome = grossSalary - 24000; // Deduct minimum taxable income
    //     if (taxableIncome > 0) {
    //         const brackets = [
    //             { limit: 8333, rate: 0.25 },
    //             { limit: 467667, rate: 0.30 },
    //             { limit: 300000, rate: 0.325 },
    //             { limit: Infinity, rate: 0.35 },
    //         ];

    //         paye = 24000 * 0.10; // Apply 10% for the first KES 24,000
    //         for (const bracket of brackets) {
    //             if (taxableIncome <= bracket.limit) {
    //                 paye += taxableIncome * bracket.rate;
    //                 break;
    //             } else {
    //                 paye += bracket.limit * bracket.rate;
    //                 taxableIncome -= bracket.limit;
    //             }
    //         }
    //         paye -= 2400; // Personal relief
    //         paye = Math.max(paye, 0); // Ensure no negative PAYE
    //     }

    //     const totalDeductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;
    //     const netSalary = grossSalary - totalDeductions;

    //     return {
    //         grossSalary,
    //         netSalary,
    //         deductions: {
    //             shif: SHIF.toFixed(2),
    //             nssfEmployee: NSSF_EMPLOYEE.toFixed(2),
    //             housingLevyEmployee: HOUSING_LEVY_EMPLOYEE.toFixed(2),
    //             paye: paye.toFixed(2),
    //         },
    //     };
    // };




    const calculateNetSalary = (grossSalary, advance, saccoLoan) => {
        // Step 1: Calculate statutory deductions (before tax)
        const SHIF = grossSalary * 0.0275; // 2.75% of gross salary
        const NSSF_EMPLOYEE = Math.min(grossSalary * 0.06, 2160); // Max of KES 2,160
        const HOUSING_LEVY_EMPLOYEE = grossSalary * 0.015; // 1.5% of gross salary
    
        // Step 2: Taxable pay after statutory deductions
        const taxablePay = grossSalary - (SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE);
    
        // Step 3: Calculate Income Tax (PAYE) on taxable pay
        let incomeTax = 0;
        let remainingIncome = taxablePay;
    
        const brackets = [
            { limit: 24000, rate: 0.10 },  // 10% up to 24,000
            { limit: 8333, rate: 0.25 },   // 25% for the next 8,333
            { limit: 467667, rate: 0.30 }, // 30% for the next 467,667
            { limit: 300000, rate: 0.325 },// 32.5% for the next 300,000
            { limit: Infinity, rate: 0.35 },// 35% for anything above
        ];
    
        for (const bracket of brackets) {
            if (remainingIncome <= bracket.limit) {
                incomeTax += remainingIncome * bracket.rate;
                break;
            } else {
                incomeTax += bracket.limit * bracket.rate;
                remainingIncome -= bracket.limit;
            }
        }
    
        // Step 4: Apply personal relief to income tax
        const PERSONAL_RELIEF = 2400;
        const paye = Math.max(incomeTax - PERSONAL_RELIEF, 0);
    
        // Step 5: Calculate net pay
        const deductions = SHIF + NSSF_EMPLOYEE + HOUSING_LEVY_EMPLOYEE + paye + advance + saccoLoan;
        const netSalary = grossSalary - deductions;
    
        return {
            grossSalary,
            taxablePay: taxablePay.toFixed(2),
            incomeTax: incomeTax.toFixed(2),
            netSalary: netSalary.toFixed(2),
            deductions: {
                shif: SHIF.toFixed(2),
                nssfEmployee: NSSF_EMPLOYEE.toFixed(2),
                housingLevyEmployee: HOUSING_LEVY_EMPLOYEE.toFixed(2),
                paye: paye.toFixed(2),
                totalDeductions: deductions.toFixed(2),
            },
        };
    };
    
    

    try {
        if (!userId || !salary) {
            return res.status(400).json({ message: 'User ID and salary are required.' });
        }

        if (!['paid', 'pending', 'failed'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Allowed values are paid, pending, or failed.' });
        }

        const user = await User.findById(userId);
        if (!user || !['teacher', 'clerk', 'admin'].includes(user.role)) {
            return res.status(404).json({ message: 'User not found or not eligible for a salary.' });
        }

        const existingSalary = await Salary.findOne({ user: userId });
        if (existingSalary) {
            existingSalary.paymentDetails.status = status;
            existingSalary.paymentDetails.datePaid = status === 'paid' ? new Date() : null;
            await existingSalary.save();

            const populatedSalary = await existingSalary.populate('user', 'firstName lastName email phone role');
            return res.status(200).json({
                message: `Salary status updated to ${status}.`,
                salary: populatedSalary,
            });
        }

        const salaryDetails = calculateNetSalary(salary, advance, saccoLoan);

        const newSalary = new Salary({
            user: userId,
            salary: salaryDetails.grossSalary,
            netSalary: salaryDetails.netSalary,
            deductions: salaryDetails.deductions,
            advance,
            saccoLoan,
            paymentDetails: {
                month: new Date().toLocaleString('default', { month: 'long' }),
                status,
                datePaid: status === 'paid' ? new Date() : null,
            },
        });

        await newSalary.save();
        await User.findByIdAndUpdate(userId, { salary: newSalary._id });

        const populatedSalary = await newSalary.populate('user', 'firstName lastName email phone role');
        return res.status(201).json({
            message: `Salary record added with status ${status}.`,
            salary: populatedSalary,
        });
    } catch (error) {
        console.error('Error adding salary:', error);
        return res.status(500).json({ message: 'Internal server error', error });
    }
};



// Controller to get all salaries
const getAllSalaries = async (req, res) => {
    try {
      // Fetch all salary records
      const salaries = await Salary.find()
        .populate("user", "firstName lastName role") // Populate user details if referenced
        .exec();
  
      if (!salaries || salaries.length === 0) {
        return res.status(404).json({ message: "No salaries found." });
      }
  
      // Respond with salaries
      res.status(200).json({ salaries });
    } catch (error) {
      console.error("Error fetching salaries:", error);
      res.status(500).json({ message: "An error occurred while fetching salaries." });
    }
};
  

const getSalaryById = async (req, res) => {
    try {
      const { id } = req.params; // Extract the salary ID from the route parameters
  
      // Fetch the salary record by ID
      const salary = await Salary.findById(id)
        .populate("user", "firstName lastName role") // Populate user details if referenced
        .exec();
  
      if (!salary) {
        return res.status(404).json({ message: "Salary not found." });
      }
  
      // Respond with the salary record
      res.status(200).json({ salary });
    } catch (error) {
      console.error("Error fetching salary:", error);
      res.status(500).json({ message: "An error occurred while fetching the salary." });
    }
  };
  


module.exports = {
    calculateSalaries,
    addSalary,
    getAllSalaries,
    getSalaryById
};
