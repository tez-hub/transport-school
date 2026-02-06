
const moment = require('moment');
const ClassFee = require('../models/ClassFee');
const Fees = require('../models/Fees');
const Student = require('../models/Student');
const sendSms = require('../utils/smsUtils');


// // Create a new fee record for a class
// exports.createFee = async (req, res) => {
//     const { classLevel, term, year, totalFee } = req.body;

//     try {

//         const fee = await ClassFee.find({ classLevel, term, year }).countDocuments()

//         if (fee >= 1){
//             return res.status(404).json({ message: "Fee amount already set" })
//         }

//         const newFee = new ClassFee({
//             classLevel,
//             term,
//             year,
//             totalFee
//         });

//         // Save the new fee record
//         await newFee.save();

//         res.status(201).json({ message: 'Fee record created successfully', fee: newFee });
//     } catch (error) {
//         console.error('Error creating fee record:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };


// Create or Update a fee record for a class
exports.createFee = async (req, res) => {
    const { classLevel, term, academicYear, items } = req.body;

    try {
        // Validate that `items` is an array and each item has both a `name` and an `amount`
        if (!Array.isArray(items) || items.some(item => !item.name || item.amount == null)) {
            return res.status(400).json({ message: "Invalid items format. Each item must have a name and an amount." });
        }

        // Use findOneAndUpdate with upsert: true to either create or update the record
        const fee = await ClassFee.findOneAndUpdate(
            { classLevel, term, academicYear },
            { $set: { items } },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json({
            message: 'Fee record saved successfully',
            fee
        });
    } catch (error) {
        console.error('Error saving fee record:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all class fees
exports.getClassFees = async (req, res) => {
    try {
        const fees = await ClassFee.find();
        res.status(200).json(fees);
    } catch (error) {
        console.error('Error getting class fees:', error);
        res.status(500).json({ message: 'Server error' });
    }
};





// getFeesWithBalances

// Pay Fees (add installment)
exports.payFees = async (req, res) => {
    const { studentId, amount, classLevel, term, academicYear } = req.body;
    try {
        // Find the fee record for the student, class, term, and year
        let feeRecord = await Fees.findOne({ student: studentId, classLevel, term, academicYear });

        // If fee record does not exist, create one
        if (!feeRecord) {
            const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
            if (!classFee) {
                return res.status(400).json({ message: "Class fee not set for this term/year" });
            }

            // If no dueDate exists in ClassFee, you can set it to a default value (e.g., end of term)
            const dueDate = new Date(); // Set the due date to the end of the term or a specified value

            feeRecord = new Fees({
                student: studentId,
                classLevel,
                term,
                academicYear,
                dueDate, // Set the due date
                payments: []
            });
        }

        // Add the new payment to the payments array
        feeRecord.payments.push({ amount });

        // Calculate the total paid (the virtual field will handle this)
        const amountPaid = feeRecord.amountPaid;

        // Get total fee from ClassFee
        const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
        const totalFee = classFee ? classFee.totalFee : 0;

        // Check if the total paid exceeds the total fee
        if (amountPaid > totalFee) {
            const overpayment = amountPaid - totalFee;

            // Handle overpayment
            if (term === 3) {
                // If it's the last term, carry over to the first term of the next year
                const nextYear = academicYear + 1;
                let nextTermFee = await Fees.findOne({ student: studentId, classLevel, term: 1, academicYear: nextYear });
                if (!nextTermFee) {
                    nextTermFee = new Fees({
                        student: studentId,
                        classLevel,
                        term: 1,
                        academicYear: nextYear,
                        dueDate: new Date(), // Default due date for the next term
                        payments: [{ amount: overpayment }]
                    });
                } else {
                    nextTermFee.payments.push({ amount: overpayment });
                }
                await nextTermFee.save();
            } else {
                // Carry over to the next term within the same year
                let nextTermFee = await Fees.findOne({ student: studentId, classLevel, term: term + 1, academicYear });
                if (!nextTermFee) {
                    nextTermFee = new Fees({
                        student: studentId,
                        classLevel,
                        term: term + 1,
                        academicYear,
                        dueDate: new Date(), // Default due date for the next term
                        payments: [{ amount: overpayment }]
                    });
                } else {
                    nextTermFee.payments.push({ amount: overpayment });
                }
                await nextTermFee.save();
            }
        }

        // Save the current fee record
        await feeRecord.save();

        const itemizedPayments = await feeRecord.getItemizedPayments();
        console.log(itemizedPayments)

        // Check if bus fee is fully paid
        const student = await Student.findById(studentId);
        if (student.busEnrolled && student.dropOffPoint) { // Only check if enrolled
            const itemized = await feeRecord.getItemizedPayments();
            const busFeeItem = itemized.find(i => i.name.startsWith('Bus Fee'));
            if (busFeeItem && busFeeItem.balance <= 0) {
                student.transportPaid = true;
                await student.save();
            }
        }

        res.status(200).json({
            message: "Payment recorded successfully",
            feeRecord,
            itemizedPayments
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getFees = async (req, res) => {
    const { studentId, classLevel, term, academicYear } = req.query;
    try {
        // Find the fee record for the student, class, term, and year
        const feeRecord = await Fees.findOne({ student: studentId, classLevel, term, academicYear });

        if (!feeRecord) {
            return res.status(404).json({ message: "No fee record found for this student and term/year." });
        }

        // Calculate total paid and balance
        const amountPaid = feeRecord.amountPaid;
        const totalFee = await feeRecord.totalFee;
        const balance = await feeRecord.balance;

        res.status(200).json({
            feeRecord,
            amountPaid,
            totalFee,
            balance,
            message: balance > 0 ? "Balance remaining" : "Fees fully paid or overpaid"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// Get Fees with Balance
// exports.getFeesWithBalances = async (req, res) => {
//     const { studentId, classLevel, term, academicYear } = req.params;

//     try {
//         // Find the fee record for the student, class, term, and year
//         const feeRecord = await Fees.findOne({ student: studentId, classLevel, term, academicYear }).populate('student', 'name')
//             // .populate('student', 'name'); // You can populate more student fields if needed
//             console.log(feeRecord)

//         if (!feeRecord) {
//             return res.status(404).json({ message: "Fee record not found" });
//         }

//         // Calculate the balance
//         const totalFee = await feeRecord.totalFee;
//         const amountPaid = feeRecord.amountPaid;
//         const balance = totalFee - amountPaid;

//         res.status(200).json({
//             message: "Fee details retrieved successfully",
//             feeRecord: {
//                 student: feeRecord.student,
//                 classLevel: feeRecord.classLevel,
//                 term: feeRecord.term,
//                 academicYear: feeRecord.academicYear,
//                 totalFee,
//                 amountPaid,
//                 balance,
//                 dueDate: feeRecord.dueDate,
//                 payments: feeRecord.payments,
//             }
//         });
//     } catch (err) {
//         res.status(500).json({ message: err.message });
//     }
// };



exports.getFeesWithBalances = async (req, res) => {
    const { studentId, classLevel, term, academicYear } = req.params;

    try {
        // Find the fee record for the student, class, term, and year
        const feeRecord = await Fees.findOne({ student: studentId, classLevel, term, academicYear })
            .populate('student', 'name');

        if (!feeRecord) {
            return res.status(404).json({ message: "Fee record not found" });
        }

        // Calculate the total fee and balance
        const totalFee = await feeRecord.calculateTotalFee();
        const amountPaid = feeRecord.amountPaid;
        const balance = totalFee - amountPaid;

        res.status(200).json({
            message: "Fee details retrieved successfully",
            feeRecord: {
                student: feeRecord.student,
                classLevel: feeRecord.classLevel,
                term: feeRecord.term,
                academicYear: feeRecord.academicYear,
                totalFee,
                amountPaid,
                balance,
                dueDate: feeRecord.dueDate,
                payments: feeRecord.payments,
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// exports.sendFeeReminders = async (req, res) => {
//   const { classLevel, term, year } = req.params; // You can filter by class, term, and year

//   try {
//     // Fetch all students in the specified class level, term, and year with outstanding balances
//     const studentsWithFees = await Fees.find({ classLevel, term, year })
//       .populate('student', 'name parent') // Assuming student references a parent
//       .populate({
//         path: 'student',
//         populate: {
//           path: 'parent', // Assuming the parent is referenced in the Student model
//           model: 'User',
//           select: 'phoneNumber', // Select the parent's phone number
//         },
//       });

//     if (!studentsWithFees.length) {
//       return res.status(404).json({ message: "No students with outstanding balances found." });
//     }

//     // Iterate over students and calculate balances
//     const remindersSent = [];
//     for (const feeRecord of studentsWithFees) {
//       const totalFee = feeRecord.totalFee;
//       const amountPaid = feeRecord.amountPaid;
//       const balance = totalFee - amountPaid;

//       if (balance > 0) {
//         const studentName = feeRecord.student.name;
//         const parentPhone = feeRecord.student.parent.phoneNumber;

//         const reminderMessage = `Dear Parent, your child ${studentName} has an outstanding balance of ${balance}. Please make the payment at your earliest convenience.`;

//         // Send SMS to the parent
//         const smsSent = await sendSms(parentPhone, reminderMessage);
//         if (smsSent) {
//           remindersSent.push({ studentName, parentPhone });
//         }
//       }
//     }

//     res.status(200).json({
//       message: "Fee reminders sent successfully.",
//       remindersSent: remindersSent,
//     });
//   } catch (err) {
//     console.error(`Error sending fee reminders: ${err.message}`);
//     res.status(500).json({ message: "An error occurred while sending fee reminders." });
//   }
// };


exports.sendFeeReminder = async (req, res) => {
    const { classLevel, term, year } = req.params;

    try {
        // Find all students with unpaid balances for the given class level, term, and year
        const feesWithBalances = await Fees.find({ classLevel, term, year })
            .populate('student', 'name parent') // Populate student and parent fields
            .exec();


        if (feesWithBalances.length === 0) {
            return res.status(404).json({ message: "No fee records with unpaid balances found." });
        }

        // for (let feeRecord of feesWithBalances) {
        //     // Fetch total fee for the classLevel, term, and year
        //     const classFee = await ClassFee.findOne({ classLevel: feeRecord.classLevel, term: feeRecord.term, year: feeRecord.year });
        //     const totalFee = classFee ? classFee.totalFee : 0;

        //     // Calculate the balance
        //     const amountPaid = feeRecord.amountPaid;
        //     const balance = totalFee - amountPaid;

        //     if (balance > 0) {
        //         // Find the parent associated with the student
        //         const parent = await User.findOne({ _id: feeRecord.student.parent, role: 'parent' });

        //         if (parent) {
        //             const message = `Dear ${parent.name}, your child ${feeRecord.student.name} has an outstanding balance of ${balance} for term ${term}, year ${year}. Please pay by the due date: ${feeRecord.dueDate.toLocaleDateString()}.`;

        //             // Send SMS reminder
        //             const smsSent = await sendSms(parent.phoneNumber, message);

        //             if (!smsSent) {
        //                 console.error(`Failed to send SMS to ${parent.name}`);
        //             }
        //         }
        //     }
        // }

        console.log(feesWithBalances)

        // res.status(200).json({ message: "Fee reminders sent successfully to parents with outstanding balances." });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};




// Add a new installment payment for a student's fees
exports.addPayment = async (req, res) => {
    const { studentId, feeId, amount } = req.body;

    try {
        // Find the fee record for the student and term
        const fee = await Fees.findById(feeId);

        if (!fee) {
            return res.status(404).json({ message: 'Fee record not found' });
        }

        // Check if the payment exceeds the remaining balance
        const balance = fee.balance; // Virtual field to calculate balance
        if (amount > balance) {
            return res.status(400).json({ message: `Payment exceeds the remaining balance of ${balance}` });
        }

        // Add the payment to the payments array
        fee.payments.push({ amount });

        // Save the updated fee record
        await fee.save();

        // Save the updated fee record
        await fee.save();

        // Check if bus fee is fully paid
        // We need to re-fetch or construct itemized payments. 
        // Since getItemizedPayments relies on 'this' context of the fee document, we can use it.
        // But we need the student object to check enrollment.
        const student = await Student.findById(fee.student);

        if (student && student.busEnrolled && student.dropOffPoint) {
            const itemized = await fee.getItemizedPayments();
            const busFeeItem = itemized.find(i => i.name.startsWith('Bus Fee'));
            if (busFeeItem && busFeeItem.balance <= 0) {
                student.transportPaid = true;
                await student.save();
            }
        }

        res.status(200).json({ message: 'Payment added successfully', fee });
    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get the student's fee balance for the current term
exports.getFeeBalance = async (req, res) => {
    const { studentId, term, year } = req.query;

    try {
        // Find the fee record for the student, term, and year
        const fee = await Fees.findOne({ student: studentId, term, year });

        if (!fee) {
            return res.status(404).json({ message: 'Fee record not found' });
        }

        // Return the balance and payment details
        res.status(200).json({
            totalFee: fee.totalFee,
            amountPaid: fee.amountPaid, // Virtual field to calculate the total paid
            balance: fee.balance, // Virtual field to calculate the balance
            payments: fee.payments
        });
    } catch (error) {
        console.error('Error fetching fee balance:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// exports.sendFeeReminders = async (req, res) => {
//     const { currentTerm, currentYear } = req.body;

//     try {
//         // Find all fees with outstanding balances for the current term and year
//         const feesWithOutstandingBalances = await Fees.find({
//             term: currentTerm,
//             year: currentYear,
//             amountPaid: { $lt: totalFee } // Unpaid balances
//         }).populate('student');

//         console.log(feesWithOutstandingBalances)

//         if (feesWithOutstandingBalances.length === 0) {
//             return res.status(200).json({ message: 'No students with outstanding fees' });
//         }

//         // Send reminders for each student with a balance
//         for (let fee of feesWithOutstandingBalances) {
//             const student = fee.student;
//             const parent = student.parent;

//             const message = `
//                 Dear ${parent.name},
//                 Your child ${student.name} has an outstanding fee balance of ${fee.balance} for the current term. 
//                 Please make the payment by ${moment(fee.dueDate).format('LL')}.
//             `;

//             // const smsSent = await sendSms(phoneNumber, message);
//             await sendEmailReminder(parent.email, message);
//         }

//     }catch(err){
//         console.log(err)
//     }
// }



// const Fees = require('../models/Fees'); // Assuming the model file is named Fees
// const moment = require('moment');
// const sendSms = require('../utils/sendSms'); // Assuming the sendSms function exists
// const sendEmailReminder = require('../utils/sendEmailReminder'); // Assuming you have an email function

// exports.sendFeeReminders = async (req, res) => {
//     const { currentTerm, currentYear } = req.body;

//     try {
//         // Find all fees for the current term and year
//         const fees = await Fees.find({
//             term: currentTerm,
//             year: currentYear
//         }).populate({
//             path: 'student',
//             populate: {
//                 path: 'parent', // Ensure we populate the parent field as well
//                 select: 'firstName lastName phone email' // Select the relevant parent fields (adjust as needed)
//             }
//         });

//         // Filter fees where amountPaid is less than totalFee (outstanding positive balances only)
//         const feesWithOutstandingBalances = [];
//         // console.log(feesWithOutstandingBalances)


//         for (let fee of fees) {
//             const totalFee = await fee.totalFee; // Calculate total fee for each record
//             const balance = totalFee - fee.amountPaid;


//             // Only include records where the balance is greater than 0
//             if (balance > 0) {
//                 fee.balance = balance; // Add balance to the fee record
//                 feesWithOutstandingBalances.push(fee); // Add fee to the list of outstanding balances
//             }
//         }



//         // // If no fees with outstanding balances are found
//         if (feesWithOutstandingBalances.length === 0) {
//             return res.status(200).json({ message: 'No students with outstanding fees' });
//         }

//         // Send reminders for each student with a positive balance
//         for (let fee of feesWithOutstandingBalances) {
//             const student = fee.student;
//             const parent = student.parent;

//             console.log(parent)

//             const message = `
//                 Dear ${parent.name},
//                 Your child ${student.name} has an outstanding fee balance ${fee.balance} of  for the current term. 
//                 Please make the payment by ${moment(fee.dueDate).format('LL')}.
//             `;

//             console.log("fee balance is", fee.balance)
//             // Sending SMS
//             await sendSms(parent.phone, message);

//             // // Optional: Send an email reminder if needed
//             // await sendEmailReminder(parent.email, message);
//         }

//         // Respond with a success message
//         res.status(200).json({ message: 'Fee reminders sent successfully' });

//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: 'Server error' });
//     }
// };


// const Fees = require('../models/Fees');
// const moment = require('moment');
// const sendSms = require('../utils/sendSms');
// const sendEmailReminder = require('../utils/sendEmailReminder');

exports.sendFeeReminders = async (req, res) => {
    const { currentTerm, currentYear } = req.body;

    try {
        // Find all fees for the current term and year, populate student and their parent details
        const fees = await Fees.find({
            term: currentTerm,
            year: currentYear
        }).populate({
            path: 'student',
            populate: {
                path: 'parent', // Ensure we populate the parent field as well
                select: 'firstName phone email' // Select the relevant parent fields
            }
        });

        // Filter fees where amountPaid is less than totalFee (outstanding positive balances only)
        const feesWithOutstandingBalances = [];

        for (let fee of fees) {
            const totalFee = await fee.totalFee; // Calculate total fee for each record
            const balance = totalFee - fee.amountPaid; // Calculate balance manually

            // Only include records where the balance is greater than 0
            if (balance > 0) {
                fee.balance = balance; // Add balance to the fee record
                // console.log(balance)
                feesWithOutstandingBalances.push(fee); // Add fee to the list of outstanding balances
            }
        }

        console.log(feesWithOutstandingBalances)

        // If no fees with outstanding balances are found
        if (feesWithOutstandingBalances.length === 0) {
            return res.status(200).json({ message: 'No students with outstanding fees' });
        }

        // Send reminders for each student with a positive balance
        for (let fee of feesWithOutstandingBalances) {
            const student = fee.student;
            const parent = student.parent;

            if (parent) {
                // console.log(parent); // Ensure parent details are logged

                const message = `
                    Dear ${parent.firstName},
                    Your child ${student.name} has an outstanding fee balance of ${fee.balance} for the current term. 
                    Please make the payment by ${moment(fee.dueDate).format('LL')}.
                `;

                console.log(fee)

                // Sending SMS
                await sendSms(parent.phone, message);

                // Optional: Send an email reminder if needed
                // await sendEmailReminder(parent.email, message);
            }
        }

        // Respond with a success message
        res.status(200).json({ message: 'Fee reminders sent successfully' });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};



// const Fee = require('../models/Fee');
// const Student = require('../models/Student');

// const Fee = require('../models/Fee');
// const Student = require('../models/Student');

// Controller to check students with fee balances in a specific class level
// exports.checkFeeBalances = async (req, res) => {
//     try {
//         const { classLevel, term, academicYear } = req.params; // Get classLevel, term, and year from request parameters

//         // Fetch all students for the specific class level
//         const students = await Student.find({ classLevel });
//         // console.log(students)

//         if (students.length === 0) {
//             return res.status(404).json({ message: 'No students found for this class level.' });
//         }

//         // Initialize an array to hold students with fee balances
//         const studentsWithBalances = [];

//         // Loop through each student and check their fee balance
//         for (const student of students) {
//             console.log(student._id)
//             const fee = await Fees.findOne({
//                 student: student._id,
//                 // classLevel,
//                 // term,
//                 // academicYear
//             }).populate('student');

//             if (fee) {
//                 const totalFee = await fee.totalFee; // Total fee for the student
//                 const amountPaid = fee.amountPaid;     // Amount paid by the student
//                 const balance = amountPaid > 0 ? totalFee - amountPaid : totalFee; // Calculate balance

//                 if (balance > 0) {
//                     studentsWithBalances.push({
//                         studentId: student._id,
//                         studentName: student.name,
//                         balance: balance,
//                         amountPaid: amountPaid,
//                         totalFee: totalFee
//                     });
//                 }
//             } else {
//                 // If there's no fee record for the student, consider the full fee amount
//                 const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
//                 if (classFee) {
//                     studentsWithBalances.push({
//                         studentId: student._id,
//                         studentName: student.name,
//                         balance: classFee.totalFee, // Full amount due
//                         amountPaid: 0, // No payments made
//                         totalFee: classFee.totalFee
//                     });
//                 }
//             }
//         }

//         // If no students with balances, return a message
//         if (studentsWithBalances.length === 0) {
//             return res.status(200).json({ message: 'All students have paid their fees in full.' });
//         }

//         // Return the list of students with balances
//         res.status(200).json({ studentsWithBalances });

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: 'Server error. Could not retrieve students with fee balances.' });
//     }
// };


exports.checkFeeBalances = async (req, res) => {
    try {
        const { classLevel, term, academicYear } = req.params;

        const students = await Student.find({ classLevel });

        if (students.length === 0) {
            return res.status(404).json({ message: 'No students found for this class level.' });
        }

        const studentsWithBalances = [];

        for (const student of students) {
            // console.log(student)
            const fee = await Fees.findOne({
                student: student._id,
                classLevel,
                term,
                academicYear
            }).populate('student');

            console.log(fee)
            if (fee) {
                const totalFee = await fee.calculateTotalFee();
                const balance = await fee.calculateBalance();

                if (balance > 0) {
                    studentsWithBalances.push({
                        studentId: student._id,
                        studentName: student.name,
                        balance: balance,
                        amountPaid: fee.amountPaid,
                        totalFee: totalFee
                    });
                }
            } else {
                const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
                if (classFee) {
                    studentsWithBalances.push({
                        studentId: student._id,
                        studentName: student.name,
                        balance: classFee.totalFee,
                        amountPaid: 0,
                        totalFee: classFee.totalFee
                    });
                }
            }
        }

        // if (studentsWithBalances.length === 0) {
        //     return res.status(200).json({ message: 'All students have paid their fees in full.' });
        // }

        res.status(200).json({ studentsWithBalances });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error. Could not retrieve students with fee balances.' });
    }
};

exports.getAllPayments = async (req, res) => {
    try {
        const fees = await Fees.find().populate('student', 'name classLevel stream');

        // Flatten all payments into a single list
        const allPayments = fees.flatMap(feeRecord => {
            if (!feeRecord.student) return []; // Skip if student deleted
            return feeRecord.payments.map(payment => ({
                _id: payment._id,
                date: payment.date,
                amount: payment.amount,
                studentId: feeRecord.student._id,
                studentName: feeRecord.student.name,
                classLevel: feeRecord.student.classLevel,
                stream: feeRecord.student.stream,
                term: feeRecord.term,
                academicYear: feeRecord.academicYear,
                feeRecordId: feeRecord._id
            }));
        });

        // Sort by date descending (newest first)
        allPayments.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json(allPayments);
    } catch (error) {
        console.error("Error fetching all payments:", error);
        res.status(500).json({ message: "Server error fetching payments" });
    }
};





// Controller to send SMS to the parent of a student with a fee balance
exports.notifyParentOfFeeBalance = async (req, res) => {
    try {
        const { studentId } = req.params; // Get the student ID from request parameters

        // Find the student by ID
        const student = await Student.findById(studentId).populate('parent'); // Assuming the Student model has a reference to the parent
        // console.log(student)
        if (!student) {
            return res.status4(40).json({ message: 'Student not found.' });
        }

        // Find the fee record for the student
        const fee = await Fees.findOne({ student: studentId });
        if (!fee) {

            // // Prepare the SMS message
            const message = `Dear Parent, Kindly, pay fees for ${student.name} for this term. Thank you.`;
            console.log(message)
            const parentPhoneNumber = student.parent.phone;

            const smsSent = await sendSms(parentPhoneNumber, message);

            // return res.status(404).json({ message: "Send message" });
            if (smsSent) {
                return res.status(200).json({ message: 'SMS sent successfully to the parent.' });
            } else {
                return res.status(500).json({ message: 'Failed to send SMS to the parent.' });
            }

        }

        // Calculate balance
        const totalFee = await fee.totalFee;
        const amountPaid = fee.amountPaid;
        const balance = totalFee - amountPaid;

        // Prepare the SMS message
        const message = `Dear Parent, your child ${student.name} has a fee balance of Ksh ${balance}. Please settle the payment.`;

        // Send SMS to the parent's phone number
        const parentPhoneNumber = student.parent.phone; // Assuming the parent document has a phoneNumber field
        // console.log(student.parent)
        const smsSent = await sendSms(parentPhoneNumber, message);

        if (smsSent) {
            return res.status(200).json({ message: 'SMS sent successfully to the parent.' });
        } else {
            return res.status(500).json({ message: 'Failed to send SMS to the parent.' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error. Could not send SMS.' });
    }
};



// Controller to get payments for a specific student
exports.getStudentPayments = async (req, res) => {
    try {
        const { studentId, classLevel, term, academicYear } = req.params;

        // Find the fee document for the specified student, classLevel, term, and year
        const fee = await Fees.findOne({
            student: studentId,
            classLevel: classLevel,
            term: term,
            academicYear: academicYear
        }).populate('student'); // Populating student details if needed

        if (!fee) {
            return res.status(404).json({ message: 'No payments found for this student in the specified term, classLevel, and year' });
        }

        const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
        // const totalFee = classFee ? classFee.totalFee : 0; // Sum of all fee items
        const totalFee = await fee.calculateTotalFee();
        const totalPaid = fee.payments.reduce((sum, payment) => sum + payment.amount, 0); // Total amount paid
        const balance = totalFee - totalPaid; // Remaining balance

        // Return the fee document, including the payments
        return res.status(200).json({
            student: fee.student,
            classLevel: fee.classLevel,
            term: fee.term,
            academicYear: fee.academicYear,
            payments: fee.payments, // Array of payments
            totalPaid: fee.amountPaid, // Virtual for total amount paid
            totalFee: totalFee, // Calculated total fee
            balance: balance // Calculated remaining balance
            // totalFee: await fee.totalFee, // Virtual for total fee
            // balance: await fee.balance // Virtual for remaining balance
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'An error occurred', error });
    }
};



// Controller to get the entire fee payment history for a specific student across all terms and academic years
exports.getStudentFeeHistory = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Find all fee documents for the specified student and populate student details if needed
        const fees = await Fees.find({ student: studentId }).populate('student');

        // If no fee documents are found, return a message
        if (!fees.length) {
            return res.status(404).json({ message: 'No fee payment history found for this student' });
        }

        // Map through each fee document to calculate the total fee, total paid, and balance
        const feeHistory = await Promise.all(
            fees.map(async (fee) => {
                const { classLevel, term, academicYear, payments } = fee;

                // Find the class fee document for this class level, term, and academic year
                const classFee = await ClassFee.findOne({ classLevel, term, academicYear });
                const totalFee = classFee ? classFee.totalFee : 0;
                const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
                const balance = totalFee - totalPaid;

                return {
                    classLevel,
                    term,
                    academicYear,
                    payments,
                    totalPaid,
                    totalFee,
                    balance,
                };
            })
        );

        // Return the full fee history for the student
        return res.status(200).json({
            student: fees[0].student, // Assuming all entries are for the same student
            feeHistory, // Array of fee history for each term and academic year
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'An error occurred', error });
    }
};



// Controller to get total amount paid by a student in a specific term
exports.getTotalAmountPaid = async (req, res) => {
    const { studentId, term, academicYear } = req.params;

    try {
        // Find all fee records for the given student, term, and academic year
        const fees = await Fees.find({
            student: studentId,
            term: term,
            academicYear: academicYear
        });

        // Calculate total amount paid by summing up the payments in each fee record
        const totalAmountPaid = fees.reduce((total, fee) => {
            return total + fee.payments.reduce((feeTotal, payment) => feeTotal + payment.amount, 0);
        }, 0);

        res.status(200).json({ studentId, term, academicYear, totalAmountPaid });
    } catch (error) {
        console.error("Error calculating total amount paid:", error);
        res.status(500).json({ error: "Failed to calculate total amount paid" });
    }
};



// Controller to get the total collections
exports.getTotalCollections = async (req, res) => {
    try {
        // Aggregate the total payments
        const result = await Fees.aggregate([
            {
                $unwind: "$payments" // Unwind the payments array to process each payment individually
            },
            {
                $group: {
                    _id: null, // Group all records together
                    totalCollections: { $sum: "$payments.amount" } // Sum up the payment amounts
                }
            }
        ]);

        // Extract the total collections from the result
        const totalCollections = result.length > 0 ? result[0].totalCollections : 0;

        res.status(200).json({
            success: true,
            totalCollections
        });
    } catch (error) {
        console.error("Error fetching total collections:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch total collections",
            error: error.message
        });
    }
};



exports.getTotalCollectionsByTermAndYear = async (req, res) => {
    try {
        const { term, academicYear } = req.query; // Expect term and academicYear as query parameters
        console.log(term)
        // Validate input
        if (!term || !academicYear) {
            return res.status(400).json({
                success: false,
                message: "Please provide both term and academicYear as query parameters."
            });
        }

        // Aggregate the total payments filtered by term and academicYear
        const result = await Fees.aggregate([
            {
                $match: {
                    term: parseInt(term, 10), // Match the term
                    academicYear: parseInt(academicYear, 10) // Match the academic year
                }
            },
            {
                $unwind: "$payments" // Unwind the payments array to process each payment individually
            },
            {
                $group: {
                    _id: null, // Group all records together
                    totalCollections: { $sum: "$payments.amount" } // Sum up the payment amounts
                }
            }
        ]);

        // Extract the total collections from the result
        const totalCollections = result.length > 0 ? result[0].totalCollections : 0;

        res.status(200).json({
            success: true,
            term: parseInt(term, 10),
            academicYear: parseInt(academicYear, 10),
            totalCollections
        });
    } catch (error) {
        console.error("Error fetching total collections by term and year:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch total collections by term and year",
            error: error.message
        });
    }
};


// --- REMINDER SYSTEM ---

// 1. Send Bus Fee Reminders (Transport Only)
exports.sendBusFeeReminders = async (req, res) => {
    const { term, academicYear } = req.body;

    try {
        // Find students enrolled in bus
        const fees = await Fees.find({ term, academicYear })
            .populate({
                path: 'student',
                match: { busEnrolled: true }, // Only bus students
                populate: { path: 'parent', select: 'firstName phone' }
            });

        const activeBusFees = fees.filter(f => f.student); // Filter out null students (not enrolled)
        let sentCount = 0;

        for (const fee of activeBusFees) {
            const itemized = await fee.getItemizedPayments();
            const busItem = itemized.find(i => i.name.startsWith('Bus Fee'));

            if (busItem && busItem.balance > 0) {
                const student = fee.student;
                const parent = student.parent;

                if (parent && parent.phone) {
                    const message = `Dear ${parent.firstName}, reminder: Bus fee for ${student.name} is outstanding (Bal: ${busItem.balance}). Please pay to ensure continued service.`;
                    await sendSms(parent.phone, message);
                    sentCount++;
                }
            }
        }

        res.status(200).json({ message: `Sent ${sentCount} bus fee reminders.` });
    } catch (error) {
        console.error("Bus reminder error:", error);
        res.status(500).json({ message: "Server error sending bus reminders." });
    }
};


// 2. Send General Fee Reminders (Variable Percentage)
exports.sendGeneralPercentageReminders = async (req, res) => {
    const { term, academicYear, minPercentage = 95 } = req.body;

    // Safety check: The user specified "If they have paid 95%, they should not be pressured."
    // So we never send reminders if fully paid or > 95%, regardless of the target minPercentage.
    const PRESERVE_THRESHOLD = 95;

    try {
        const fees = await Fees.find({ term, academicYear })
            .populate({
                path: 'student',
                populate: { path: 'parent', select: 'firstName phone' }
            });

        let sentCount = 0;

        for (const fee of fees) {
            const totalFee = await fee.calculateTotalFee();
            if (totalFee === 0) continue;

            const paid = fee.amountPaid;
            const percentage = (paid / totalFee) * 100;

            // Rule: Don't pressure if > 95% paid (or if they meet the current target, obviously)
            if (percentage >= PRESERVE_THRESHOLD) continue;

            // Send reminder if they are below the TARGET percentage
            if (percentage < minPercentage) {
                const student = fee.student;
                const parent = student.parent;
                const balance = totalFee - paid;
                const shortfall = (minPercentage / 100 * totalFee) - paid;

                if (parent && parent.phone) {
                    // Customize message based on the target
                    let phase = "outstanding fee balance";
                    if (minPercentage <= 50) phase = "start-of-term requirement (50%)";
                    else if (minPercentage <= 80) phase = "mid-term requirement (80%)";
                    else phase = "term completion requirement";

                    const message = `Dear ${parent.firstName}, reminder for ${student.name}. You have paid ${percentage.toFixed(1)}%. School requires ${minPercentage}% by this stage (${phase}). Shortfall: ${shortfall.toLocaleString()}. Please pay to avoid disruption.`;

                    await sendSms(parent.phone, message);
                    sentCount++;
                }
            }
        }

        res.status(200).json({ message: `Sent ${sentCount} reminders for <${minPercentage}% target.` });
    } catch (error) {
        console.error("General reminder error:", error);
        res.status(500).json({ message: "Server error sending general reminders." });
    }
};

// 3. Set Promise To Pay Date
exports.setPromiseToPay = async (req, res) => {
    const { feeId, date } = req.body;
    try {
        const fee = await Fees.findById(feeId);
        if (!fee) return res.status(404).json({ message: "Fee record not found" });

        fee.promiseToPayDate = new Date(date);
        await fee.save();
        res.status(200).json({ message: "Promise to pay date recorded.", fee });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Send Promise Reminders (Check if promise date is due/near)
exports.checkPromiseReminders = async (req, res) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        // Find fees where promise date is today
        const fees = await Fees.find({
            promiseToPayDate: { $gte: startOfDay, $lte: endOfDay }
        }).populate({
            path: 'student',
            populate: { path: 'parent', select: 'firstName phone' }
        });

        let sentCount = 0;
        for (const fee of fees) {
            const student = fee.student;
            const parent = student.parent;
            const balance = (await fee.calculateTotalFee()) - fee.amountPaid;

            if (balance > 0 && parent && parent.phone) {
                const message = `Dear ${parent.firstName}, simply proceeding as agreed. Promise to pay for ${student.name} is due today. Balance: ${balance}.`;
                await sendSms(parent.phone, message);

                fee.lastReminderSent = new Date();
                await fee.save();
                sentCount++;
            }
        }
        res.status(200).json({ message: `Sent ${sentCount} promise reminders.` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
