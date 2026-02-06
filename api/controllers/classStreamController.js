const ClassStream = require('../models/ClassStream');
const Student = require('../models/Student');


const addStream = async (req, res) => {
    try {
        const { classLevel, stream, classTeacher } = req.body;

        // Find the class teacher for the given class and stream
        const classStream = await ClassStream.findOne({ classLevel, stream, year });

        if (!classStream) {
            return res.status(400).json({ message: 'Class and stream not found or teacher not assigned' });
        }

        // Create the student with the found class teacher
        const newClassStream = new ClassStream({
            classLevel,
            stream,
            classTeacher
        });

        await newClassStream.save();
        res.status(201).json(newClassStream);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};


const addStudent = async (req, res) => {
    try {
        const { name, classLevel, stream, term, parent, busEnrolled, bus } = req.body;

        // Find the class teacher for the given class and stream
        const classStream = await ClassStream.findOne({ classLevel, stream });

        if (!classStream) {
            return res.status(400).json({ message: 'Class and stream not found or teacher not assigned' });
        }

        // Create the student with the found class teacher
        const newStudent = new Student({
            name,
            classLevel,
            stream,
            term,
            parent,
            attendance: [],
            performance: [],
            busEnrolled,
            bus
        });

        await newStudent.save();
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

module.exports = {
    addStudent,
    addStream
};
