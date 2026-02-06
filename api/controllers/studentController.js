const Class = require('../models/Class');
const DropOffPoint = require('../models/DropOffPoint');
const Student = require('../models/Student');
const User = require('../models/User');
const Fee = require('../models/Fees');
const Performance = require('../models/Performance');
const Timetable = require('../models/Timetable');
const ClassFee = require('../models/ClassFee');

// Get all students
exports.getStudents = async (req, res) => {
    try {
        const students = await Student.find().populate('parent', 'firstName lastName phone email');
        res.status(200).json(students);;
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all students in Kindergarten
exports.getStudentsInKindergarten = async (req, res) => {
    try {
        const students = await Student.find({ classLevel: { $lt: 1 } }).populate('parent', 'firstName lastName phone email');
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getStudentss = async (req, res) => {
    try {
        const students = await Student.find().populate('parent', 'name email');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getStudentCount = async (req, res) => {
    try {
        // Get the count of all students
        const studentCount = await Student.countDocuments();

        // Return the count in JSON format
        res.status(200).json({ count: studentCount });
    } catch (error) {
        console.error('Error counting students:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// exports.getStudentsCount = async (req, res) => {
//     try {
//         // Get the count of all students
//         const studentCount = await User.find();

//         // Return the count in JSON format
//         res.status(200).json({ count: studentCount });
//     } catch (error) {
//         console.error('Error counting students:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };

// getStudentsCount

exports.getParentsAndStudents = async (req, res) => {
    try {
        // Find all users who are parents
        const parents = await User.find({ role: 'parent' })
            .select('firstName lastName phone email') // Select only relevant parent fields
            .lean(); // Convert mongoose documents to plain JavaScript objects

        // For each parent, find their students
        const parentsWithStudents = await Promise.all(parents.map(async parent => {
            const students = await Student.find({ parent: parent._id }).select('name classLevel stream');
            return {
                ...parent,
                students
            };
        }));

        res.json(parentsWithStudents);
    } catch (error) {
        console.error(error);
        console.log(error)
        res.status(500).json({ message: 'Server errottr' });
    }
};


exports.getParentsAndStudentsWithId = async (req, res) => {
    const { parentId } = req.params;
    try {
        // Find all users who are parents
        const parents = await User.find({ _id: parentId, role: 'parent' })
            .select('firstName lastName phone email') // Select only relevant parent fields
            .lean();

        // For each parent, find their students and calculate details
        const parentsWithStudents = await Promise.all(parents.map(async parent => {
            const students = await Student.find({ parent: parent._id });

            const studentsWithDetails = await Promise.all(students.map(async (student) => {
                // Calculate Attendance
                let attendancePercentage = 0;
                if (student.attendance && student.attendance.length > 0) {
                    const presentCount = student.attendance.filter(a => a.status === 'Present').length;
                    attendancePercentage = Math.round((presentCount / student.attendance.length) * 100);
                }

                // Calculate Fee Balance
                let feeBalance = 0;
                try {
                    let fee = await Fee.findOne({
                        student: student._id,
                        classLevel: student.classLevel,
                        term: student.term,
                        academicYear: parseInt(student.academicYear)
                    });

                    if (fee) {
                        feeBalance = await fee.calculateBalance();
                    } else {
                        // Fallback: Calculate from ClassFee if no record exists
                        let classFee = await ClassFee.findOne({
                            classLevel: student.classLevel,
                            term: student.term,
                            academicYear: parseInt(student.academicYear)
                        });

                        // Smarter Fallback: Find latest available class fee if exact year not found
                        if (!classFee) {
                            classFee = await ClassFee.findOne({
                                classLevel: student.classLevel,
                                term: student.term
                            }).sort({ academicYear: -1 });
                        }

                        if (classFee) {
                            feeBalance = classFee.items.reduce((sum, item) => sum + item.amount, 0);

                            // Add bus fee if applicable
                            if (student.busEnrolled && student.dropOffPoint) {
                                const dropOff = await DropOffPoint.findById(student.dropOffPoint);
                                if (dropOff) {
                                    feeBalance += dropOff.busFee;
                                }
                            }
                        }
                    }
                } catch (err) {
                    console.error(`Error calculating fee for student ${student.name}:`, err);
                }

                return {
                    _id: student._id,
                    name: student.name,
                    classLevel: student.classLevel,
                    stream: student.stream,
                    term: student.term,
                    status: student.alumniStatus ? 'Graduated' : 'Active',
                    attendance: `${attendancePercentage}%`,
                    feeBalance: feeBalance,
                    busEnrolled: student.busEnrolled,
                    transportPaid: student.transportPaid,
                    busRouteId: student.bus ? student.bus._id : null
                };
            }));

            return {
                ...parent,
                students: studentsWithDetails
            };
        }));

        res.json(parentsWithStudents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getMStudentCount = async (req, res) => {
    try {
        // Get the count of all students
        const studentCount = await Student.countDocuments();

        // Return the count in JSON format
        res.status(200).json({ count: studentCount });
    } catch (error) {
        console.error('Error counting students:', error);
        res.status(500).json({ message: 'Serverl error' });
    }
};


exports.getStudentss = async (req, res) => {
    try {
        const students = await Student.find().populate('parent', 'name email');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Serverl error' });
    }
};

// Get  student count
exports.getStudentsCount = async (req, res) => {
    try {
        const students = await User.find({ role: 'parent' })
        // .populate('parent', 'firstName email');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getStudentlsCount = async (req, res) => {
    try {
        const students = await User.find({ role: 'parent' })
        // .populate('parent', 'firstName email');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


// Get a single student by ID
// Get a single student by ID
exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
            .populate('parent', 'firstName lastName phone email')
            .populate('bus')
            .populate('dropOffPoint');

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Calculate Attendance
        let attendancePercentage = 0;
        if (student.attendance && student.attendance.length > 0) {
            const presentCount = student.attendance.filter(a => a.status === 'Present').length;
            attendancePercentage = Math.round((presentCount / student.attendance.length) * 100);
        }

        // Calculate Fee Details
        let feeBalance = 0;
        let totalFee = 0;
        let amountPaid = 0;
        let payments = [];

        let feeId = null;

        try {
            // Fetch all fee records for the student to get complete history
            const allFees = await Fee.find({ student: student._id }).populate('student');

            if (allFees && allFees.length > 0) {
                // Calculate total outstanding balance across all records
                for (const fee of allFees) {
                    const balance = await fee.calculateBalance();
                    feeBalance += balance;

                    // Add payments to the master list
                    if (fee.payments && fee.payments.length > 0) {
                        payments.push(...fee.payments);
                    }
                }

                // For display purposes, "Annual Fee" and "Paid Amount" usually refer to the current academic context
                const currentFee = allFees.find(f =>
                    f.classLevel == student.classLevel &&
                    f.term == student.term &&
                    f.academicYear == student.academicYear
                );

                if (currentFee) {
                    totalFee = await currentFee.calculateTotalFee();
                    amountPaid = currentFee.amountPaid;
                    feeId = currentFee._id;
                } else {
                    // Fallback for current context if no specific record exists
                    let classFee = await ClassFee.findOne({
                        classLevel: student.classLevel,
                        term: student.term,
                        academicYear: parseInt(student.academicYear)
                    });

                    if (!classFee) {
                        classFee = await ClassFee.findOne({
                            classLevel: student.classLevel,
                            term: student.term
                        }).sort({ academicYear: -1 });
                    }

                    if (classFee) {
                        totalFee = classFee.items.reduce((sum, item) => sum + item.amount, 0);
                        if (student.busEnrolled && student.dropOffPoint) {
                            const dropOff = await DropOffPoint.findById(student.dropOffPoint);
                            if (dropOff) totalFee += dropOff.busFee;
                        }
                        feeBalance += totalFee; // Assuming nothing paid if no record exists
                    }
                }
            } else {
                // Total fallback if NO fee records exist at all
                let classFee = await ClassFee.findOne({
                    classLevel: student.classLevel,
                    term: student.term,
                    academicYear: parseInt(student.academicYear)
                });

                if (!classFee) {
                    classFee = await ClassFee.findOne({
                        classLevel: student.classLevel,
                        term: student.term
                    }).sort({ academicYear: -1 });
                }

                if (classFee) {
                    totalFee = classFee.items.reduce((sum, item) => sum + item.amount, 0);
                    if (student.busEnrolled && student.dropOffPoint) {
                        const dropOff = await DropOffPoint.findById(student.dropOffPoint);
                        if (dropOff) totalFee += dropOff.busFee;
                    }
                    feeBalance = totalFee;
                    amountPaid = 0;
                }
            }
        } catch (err) {
            console.error(`Error calculating fee for student ${student.name}:`, err);
        }

        const studentData = {
            ...student.toObject(),
            grade: `Grade ${student.classLevel} ${student.stream}`, // Format grade for frontend
            status: student.alumniStatus ? 'Graduated' : 'Active',
            attendancePercentage: `${attendancePercentage}%`,
            feeBalance,
            totalFee,
            amountPaid,
            totalFee,
            amountPaid,
            payments,
            feeId: feeId
        };

        res.json(studentData);
    } catch (error) {
        console.error("Error fetching student:", error);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getStudentByClass = async (req, res) => {

    try {
        const student = await Student.find({ classLevel: req.params.classLevel, stream: req.params.stream }).populate('parent', 'firstName phone email');

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getStudentByClassLevel = async (req, res) => {

    try {
        const student = await Student.find({ classLevel: req.params.classLevel }).populate('parent', 'firstName phone email');

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }

};

// Add a new student
// exports.addStudent = async (req, res) => {
//     const { name, grade, parent, busEnrolled } = req.body;

//     try {
//         const student = await Student.create({ name, grade, parent,  busEnrolled });
//         res.status(201).json(student);
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// };


// Add a new student
exports.addStudent = async (req, res) => {
    const { name, classLevel, stream, term, parent, busEnrolled, gender, academicYear, attendance, bus, dropOffPoint } = req.body;

    try {

        let dropOff = null;
        if (busEnrolled) {
            dropOff = await DropOffPoint.findById(dropOffPoint);
            if (!dropOff) {
                return res.status(400).json({ error: 'Invalid drop-off point.' });
            }
        }

        // Validate required fields
        if (!name || !stream || !classLevel || !term || !parent || !academicYear || !gender) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Create a new student
        const student = await Student.create({
            name,
            classLevel,
            term,
            parent,
            busEnrolled,
            gender,
            stream,
            academicYear,
            attendance,
            bus,
            dropOffPoint: dropOff ? dropOff._id : null,
            pickupLocation: dropOff ? dropOff.coordinates : undefined,
            dropoffLocation: dropOff ? dropOff.coordinates : undefined
        });

        // Create an initial fee record for the student if a class fee is set
        try {
            let classFee = await ClassFee.findOne({
                classLevel: student.classLevel,
                term: student.term,
                academicYear: parseInt(student.academicYear)
            });

            if (!classFee) {
                classFee = await ClassFee.findOne({
                    classLevel: student.classLevel,
                    term: student.term
                }).sort({ academicYear: -1 });
            }

            if (classFee) {
                // Set default due date to 30 days from now
                const dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + 30);

                await Fee.create({
                    student: student._id,
                    classLevel: student.classLevel,
                    term: student.term,
                    academicYear: classFee.academicYear, // Use the matched fee year!
                    dueDate,
                    payments: []
                });
                console.log(`Initial fee record created for student: ${student.name} using ${classFee.academicYear} rates`);
            }
        } catch (feeError) {
            console.error('Error creating initial fee record:', feeError);
            // We don't fail the admission if fee creation fails, but we log it
        }

        res.status(201).json(student);
    } catch (error) {
        console.error('Error adding student:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a student record
exports.updateStudent = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    console.log(updates)

    try {
        const student = await Student.findByIdAndUpdate(id, updates, { new: true }).populate('parent', 'name');
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a student
exports.deleteStudent = async (req, res) => {
    const { id } = req.params;

    try {
        await Student.findByIdAndDelete(id);
        res.json({ message: 'Student deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


// Update student's class and term at the end of the term
exports.updateProgression = async (req, res) => {
    const { id } = req.params; // Student ID

    try {
        // Find the student by ID
        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Check current term
        if (student.term === 1) {
            // Move to the next term (1st to 2nd)
            try {
                student.term = 2;
            } catch (err) {
                console.log(err)
            }
        }
        else if (student.term === 2) {
            // Move to the next term (2nd to 3rd)
            try {
                student.term = 3
            } catch (err) {
                console.log(err)
            }
        }
        else if (student.term === 3) {
            // Move to the next class level and reset term to 1st
            try {

                student.classLevel += 1;
                student.term = 1;

                // Update the academic year if needed
                // Assume academic year needs to change when the student advances to the next class
                const currentYear = parseInt(student.academicYear, 10);
                student.academicYear = (currentYear + 1).toString();
            } catch (err) {
                console.log(err)
            }
        }

        else if (student.academicYear === 9) {
            if (student.term === 3) {
                console.log(student)
            }
        }

        // Save the updated student record
        await student.save();

        res.json({ message: 'Progression updated', student });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


// Update progression (class and term) for all students
exports.updateProgressionForAllStudents = async (req, res) => {
    try {
        // Find all students
        const students = await Student.find();

        // const classes = await Class.find()

        if (students.length === 0) {
            return res.status(404).json({ message: 'No students found' });
        }

        // if (classes.length ===0){
        //     console.log("No classes found!")
        // }

        // Loop through each student and update progression
        const updatedStudents = await Promise.all(
            students.map(async (student) => {
                if (student.term === 1) {
                    // Move to the next term (1st to 2nd)
                    student.term = 2;
                }
                else if (student.term === 2) {
                    student.term = 3
                }
                else if (student.term === 3) {
                    // Move to the next class level and reset term to 1st
                    student.classLevel += 1;
                    student.term = 1;

                    // Update academic year if needed (optional)
                    const currentYear = parseInt(student.academicYear, 10);
                    student.academicYear = (currentYear + 1).toString();
                }

                else if (student.academicYear === 9 && student.term === 3) {
                    student.alumniStatus = true
                }

                // // Save each student after updating
                return student.save();


            })


        );

        res.json({ message: 'Progression updated for all students', updatedStudents });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getGenderCounts = async (req, res) => {
    try {
        // Aggregate query to group students by gender and count them
        const genderCounts = await Student.aggregate([
            {
                $group: {
                    _id: "$gender",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Initialize male and female counts to zero
        let maleCount = 0;
        let femaleCount = 0;

        // Iterate over the results and assign the counts accordingly
        genderCounts.forEach(group => {
            if (group._id === 'M') {
                maleCount = group.count;
            } else if (group._id === 'F') {
                femaleCount = group.count;
            }
        });

        // Return the counts as JSON
        res.status(200).json({
            maleCount,
            femaleCount
        });

    } catch (error) {
        console.error('Error fetching gender counts:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
};



// const Student = require('../models/Student');
// const User = require('../models/User');

// exports.addStudent = async (req, res) => {
//     const { name, age, classLevel, parentId } = req.body;

//     try {
//         // Check if the parent exists
//         const parent = await User.findById(parentId);
//         if (!parent) {
//             return res.status(404).json({ message: 'Parent not found' });
//         }

//         // Create the student record
//         const student = new Student({
//             name,
//             age,
//             classLevel,
//             parent: parentId
//         });

//         await student.save();

//         res.status(201).json({ message: 'Student added successfully', student });
//     } catch (error) {
//         console.error('Error adding student:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };


exports.getMaleCounts = async (req, res) => {
    try {
        const maleStudentsCount = await Student.countDocuments({ gender: 'M' });
        res.json({ count: maleStudentsCount });
    } catch (error) {
        console.error("Error fetching: ", error)
        res.status(500).json({ error: "Error fetching male student count" });
    }
};


// const Student = require('../models/Student');

exports.getParentStudents = async (req, res) => {
    try {
        const parentId = '66f454bf6f5994cd458db028'; // Assuming the parent is logged in and their ID is in req.user

        const students = await Student.find({ parent: parentId })
            .populate('parent', 'firstName lastName email')
            // .populate('performance')
            .populate('bus');

        // if (!students || students.length === 0) {
        //     return res.status(404).json({ message: 'No students found for this parent.' });
        // }

        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error });
    }
};

// getParentsAndStudentsWithId

// exports.getParentsAndStudents = async (req, res) => {
//     try {
//         // Find all users who are parents
//         const parents = await User.find({ role: 'parent' })
//             .select('firstName lastName phone email') // Select only relevant parent fields
//             .lean(); // Convert mongoose documents to plain JavaScript objects

//         // For each parent, find their students
//         const parentsWithStudents = await Promise.all(parents.map(async parent => {
//             const students = await Student.find({ parent: parent._id }).select('name classLevel stream');
//             return {
//                 ...parent,
//                 students
//             };
//         }));

//         res.json(parentsWithStudents);
//     } catch (error) {
//         console.error(error);
//         console.log(error)
//         res.status(500).json({ message: 'Server errottr' });
//     }
// };

// module.exports = { getParentStudents };
// Get unique class levels and streams for communication groups
exports.getClassGroups = async (req, res) => {
    try {
        const groups = await Student.aggregate([
            {
                $group: {
                    _id: { classLevel: "$classLevel", stream: "$stream" }
                }
            },
            {
                $project: {
                    _id: 0,
                    classLevel: "$_id.classLevel",
                    stream: "$_id.stream"
                }
            },
            {
                $sort: { classLevel: 1, stream: 1 }
            }
        ]);
        res.status(200).json(groups);
    } catch (error) {
        console.error('Error fetching class groups:', error);
        res.status(500).json({ message: 'Server error while fetching groups' });
    }
};
