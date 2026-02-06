const Student = require('../models/Student')
const Performance = require('../models/Performance');
const AdminSetting = require('../models/AdminSetting');

exports.addPerformance = async (req, res) => {
    const { term, academicYear, classLevel, subjects } = req.body;

    if (!term || !academicYear || !subjects || !Array.isArray(subjects)) {
        return res.status(400).json({ message: "Term, academic year, and subjects are required" });
    }

    try {
        const settings = await AdminSetting.findOne();
        if (settings && !settings.canAddResults) {
            return res.status(403).json({ message: "Result upload is currently disabled by admin." });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const newPerformance = new Performance({
            student: student._id,
            term,
            academicYear,
            classLevel,
            examType: req.body.examType || 'Final Exam',
            subjects
        });

        await newPerformance.save();

        res.status(201).json(newPerformance);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.updatePerformance = async (req, res) => {
    const { term, academicYear, classLevel, subjects } = req.body;

    try {
        // Find the student first by ID
        const student = await Student.findById(req.params.studentId);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Find the performance by ID and ensure it belongs to the student
        const performance = await Performance.findOne({
            _id: req.params.performanceId,
            student: student._id
        });

        if (!performance) {
            return res.status(404).json({ message: 'Performance record not found' });
        }

        // Update fields only if they are provided in the request body
        if (term) performance.term = term;
        if (academicYear) performance.academicYear = academicYear;
        if (classLevel) performance.classLevel = classLevel;
        if (req.body.examType) performance.examType = req.body.examType;
        if (subjects) performance.subjects = subjects;

        // Save the updated performance document
        await performance.save();

        res.status(200).json({ message: 'Performance updated successfully', performance });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};


exports.getPerformances = async (req, res) => {
    const { term, academicYear, classLevel } = req.query;

    if (!term || !academicYear) {
        return res.status(400).json({ message: "Term and academic year are required" });
    }

    try {
        // Define the query object with mandatory fields
        const query = { term, academicYear };
        if (classLevel) {
            query.classLevel = classLevel;
        }

        // Fetch performances with optional class level filtering, populated with student names
        const performances = await Performance.find(query)
            .populate('student', 'name')
            .sort({ classLevel: 1, student: 1 }); // Sort by class level and then by student

        res.status(200).json({ performances });
    } catch (error) {
        console.error("Error fetching performances:", error);
        res.status(500).json({ message: "Error retrieving performance records" });
    }
};
// getPerformanceByStudentId

exports.getAllPerformances = async (req, res) => {
    try {
        const performances = await Performance.find().populate('student', 'firstName lastName')
            .populate('student', 'name');
        res.status(200).json(performances);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};


exports.getPerformanceById = async (req, res) => {
    try {
        const performance = await Performance.findById(req.params.id)
            .populate('student', 'firstName lastName');

        if (!performance) {
            return res.status(404).json({ message: 'Performance not found' });
        }

        res.status(200).json(performance);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.addBulkPerformance = async (req, res) => {
    const { term, academicYear, classLevel, subject, data } = req.body;

    if (!term || !academicYear || !subject || !Array.isArray(data)) {
        return res.status(400).json({ message: "Term, academic year, subject, and results data are required" });
    }

    try {
        const settings = await AdminSetting.findOne();
        if (settings && !settings.canAddResults) {
            return res.status(403).json({ message: "Result upload is currently disabled by admin." });
        }

        const results = [];
        for (const item of data) {
            const { studentId, score, expectation, remarks } = item;
            const examType = req.body.examType || 'Final Exam';

            // Find existing performance record for this student/term/year/class/examType
            let performance = await Performance.findOne({
                student: studentId,
                term,
                academicYear,
                classLevel,
                examType
            });

            const subjectData = {
                subject,
                score,
                expectation: expectation || remarks // Use expectation if provided, fallback to remarks
            };

            if (performance) {
                // Update existing subject or add new one
                const subjectIndex = performance.subjects.findIndex(s => s.subject === subject);
                if (subjectIndex !== -1) {
                    performance.subjects[subjectIndex] = subjectData;
                } else {
                    performance.subjects.push(subjectData);
                }
                await performance.save();
            } else {
                // Create new record
                performance = new Performance({
                    student: studentId,
                    term,
                    academicYear,
                    classLevel,
                    examType,
                    subjects: [subjectData]
                });
                await performance.save();
            }
            results.push(performance);
        }

        res.status(201).json({ message: 'Bulk performance updated successfully', results });
    } catch (error) {
        console.error('Error adding bulk performance:', error);
        res.status(500).json({ message: 'Server error', error });
    }
};



// Get a specific teacher by ID
exports.getPerformanceByStudentId = async (req, res) => {
    const { studentId } = req.params;

    try {
        // Find the teacher by ID
        const teacher = await Performance.find({ student: studentId }).populate('student', 'name firstName lastName classLevel');

        if (!teacher) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(teacher);
    } catch (error) {
        console.error('Error fetching teacher by ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
};



exports.getPerformanceByStudentAndId = async (req, res) => {
    const { studentId, performanceId } = req.params;

    try {
        // Find the student to ensure they exist
        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Find the performance by ID and ensure it belongs to the specified student
        const performance = await Performance.findOne({
            _id: performanceId,
            student: student._id
        });

        if (!performance) {
            return res.status(404).json({ message: 'Performance record not found' });
        }

        // Return the performance data
        res.status(200).json(performance);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};