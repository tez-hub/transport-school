const { default: mongoose } = require('mongoose');
const Teacher = require('../models/Teacher');
const Timetable = require('../models/Timetable');
const User = require('../models/User');


// Create a new timetable
exports.createTimetable = async (req, res) => {
    const { classLevel, stream, term, day, schedule } = req.body;

    try {
        // Validate that the teacher IDs exist in the User collection
        for (let lesson of schedule) {
            const teacher = await User.findById(lesson.teacher);
            if (!teacher || teacher.role !== 'teacher') {
                return res.status(400).json({ message: `Invalid teacher ID: ${lesson.teacher}` });
            }
        }


        const timetable = new Timetable({
            classLevel,
            stream,
            term,
            day,
            schedule
        });

        await timetable.save();
        res.status(201).json({ message: 'Timetable created successfully', timetable });
    } catch (error) {
        console.error('Error creating timetable:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Get timetable by class level
exports.getTimetableByClass = async (req, res) => {
    const { classLevel } = req.params;

    try {
        const timetable = await Timetable.find({ classLevel }).populate('schedule.teacher', 'firstName lastName email');
        if (!timetable.length) {
            return res.status(404).json({ message: 'No timetable found for this class level' });
        }

        res.status(200).json(timetable);
    } catch (error) {
        console.error('Error retrieving timetable:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get timetable by class level and optional stream
exports.getTimetableByClassAndStream = async (req, res) => {
    const { classLevel, stream } = req.params;

    console.log(classLevel)

    try {
        let timetable;
        if (stream) {
            // Fetch timetable for classLevel with stream
            timetable = await Timetable.find({ classLevel, stream }).populate('schedule.teacher', 'firstName email');
        } else {
            // Fetch timetable for classLevel without stream
            timetable = await Timetable.find({ classLevel, stream: { $exists: false } }).populate('schedule.teacher', 'firstName email');
        }

        if (!timetable.length) {
            return res.status(404).json({ message: 'No timetable found for this class level/stream' });
        }

        res.status(200).json(timetable);
    } catch (error) {
        console.error('Error retrieving timetable:', error);
        res.status(500).json({ message: 'Server error' });
    }
};



// // Get timetable by teacher ID
// exports.getTimetableByTeacher = async (req, res) => {
//     const { teacherId } = req.params;

//     try {
//         const timetable = await Timetable.find({ 'schedule.teacher': teacherId })
//             .populate('schedule.teacher', 'firstName lastName email');

//         if (!timetable.length) {
//             return res.status(404).json({ message: 'No timetable found for this teacher' });
//         }

//         res.status(200).json(timetable);
//     } catch (error) {
//         console.error('Error retrieving timetable:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// };

// Get timetable by teacher ID
exports.getTimetableByTeacher = async (req, res) => {
    const { teacherId } = req.params;

    try {
        const timetable = await Timetable.find({
            schedule: {
                $elemMatch: { teacher: teacherId }
            }
        })
            .populate('schedule.teacher', 'firstName lastName email');

        if (!timetable.length) {
            return res.status(404).json({ message: 'No timetable found for this teacher' });
        }

        // Filter the schedule to only include the specific teacher's entries
        const filteredTimetable = timetable.map((item) => {
            const filteredSchedule = item.schedule.filter(schedule => schedule.teacher._id.toString() === teacherId);
            return { ...item._doc, schedule: filteredSchedule };
        });

        res.status(200).json(filteredTimetable);
    } catch (error) {
        console.error('Error retrieving timetable:', error);
        res.status(500).json({ message: 'Server error' });
    }
};



// const Teacher = require('../models/Teacher');
// const User = require('../models/User');

// Controller to assign a teacher to a class
exports.assignClassTeacher = async (req, res) => {
    const { userId, classLevel, stream } = req.body;

    try {
        // Find the user and check if they are a teacher
        const user = await User.findById(userId);
        // 1. Remove any other teacher currently assigned to this specific class/stream
        await Teacher.deleteOne({ classLevel, stream });

        // 2. Assign or update this teacher's assignment (moves them if they were elsewhere)
        const teacher = await Teacher.findOneAndUpdate(
            { user: userId },
            { classLevel, stream },
            { new: true, upsert: true }
        );

        res.status(200).json({ message: 'Teacher assigned to class successfully', teacher });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Controller to unassign a teacher from a class
exports.unassignClassTeacher = async (req, res) => {
    const { classLevel, stream } = req.body;

    try {
        await Teacher.deleteOne({ classLevel, stream });
        res.status(200).json({ message: 'Teacher unassigned from class successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


exports.getLessonsForToday = async (req, res) => {
    const { teacherId } = req.params;

    console.log(teacherId)

    // Get the current day of the week (e.g., 'Monday')
    const today = new Date().toLocaleString('en-US', { weekday: 'long' });

    try {
        // Query the Timetable collection
        const timetables = await Timetable.find({
            day: "Monday",
            'schedule.teacher': teacherId
        });

        console.log(timetables)

        // Calculate the total number of lessons
        let totalLessons = 0;
        timetables.forEach(timetable => {
            totalLessons += timetable.schedule.filter(lesson => lesson.teacher.toString() === teacherId).length;
        });

        return res.status(200).json({
            success: true,
            message: `Total lessons for teacher on ${today}`,
            totalLessons
        });
    } catch (error) {
        console.error('Error fetching lessons for teacher:', error);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while fetching lessons',
            error: error.message
        });
    }
};




exports.getLessonsAndClassesForToday = async (req, res) => {
    const { teacherId } = req.params;

    // Get the current day of the week (e.g., 'Monday')
    const today = new Date().toLocaleString('en-US', { weekday: 'long' });

    try {
        // Query the Timetable collection
        const timetables = await Timetable.find({
            day: today,
            'schedule.teacher': teacherId
        });

        let totalLessons = 0;
        const uniqueClasses = new Set();

        timetables.forEach(timetable => {
            timetable.schedule.forEach(lesson => {
                if (lesson.teacher.toString() === teacherId) {
                    totalLessons += 1;

                    // Add unique classLevel and stream to the Set
                    const classIdentifier = `${timetable.classLevel}-${timetable.stream}`;
                    uniqueClasses.add(classIdentifier);
                }
            });
        });

        return res.status(200).json({
            success: true,
            message: `Lessons and classes for teacher on ${today}`,
            totalLessons,
            totalClasses: uniqueClasses.size
        });
    } catch (error) {
        console.error('Error fetching lessons and classes for teacher:', error);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while fetching data',
            error: error.message
        });
    }
};



// Controller to calculate total teaching time
// exports.getTotalTeachingTime = async (req, res) => {
//     try {
//         const teacherId = req.params.teacherId; // Get teacher ID from route parameter
//         const currentDay = new Date().toLocaleString('en-us', { weekday: 'long' }); // Get current day of the week

//         // Fetch timetables for the teacher for the current day
//         const timetables = await Timetable.find({ 
//             day: currentDay,
//             'schedule.teacher': teacherId 
//         });

//         let totalMinutes = 0;

//         // Calculate total teaching time
//         timetables.forEach(timetable => {
//             timetable.schedule.forEach(lesson => {
//                 if (lesson.teacher.toString() === teacherId) {
//                     const startTime = new Date(`1970-01-01T${lesson.startTime}:00`);
//                     const endTime = new Date(`1970-01-01T${lesson.endTime}:00`);
//                     totalMinutes += (endTime - startTime) / (1000 * 60); // Convert to minutes
//                 }
//             });
//         });

//         // Convert total minutes to hours and minutes
//         const hours = Math.floor(totalMinutes / 60);
//         const minutes = totalMinutes % 60;

//         res.status(200).json({ hours, minutes });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: 'Error calculating total teaching time' });
//     }
// };



// Helper function to parse time and return total minutes since midnight
const parseTimeToMinutes = (timeString) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
};

// Controller to calculate total teaching time
exports.getTotalTeachingTime = async (req, res) => {
    try {
        const teacherId = req.params.teacherId; // Get teacher ID from route parameter
        const currentDay = new Date().toLocaleString('en-us', { weekday: 'long' }); // Get current day of the week

        // console.log(teacherId)
        // Fetch timetables for the teacher for the current day
        const timetables = await Timetable.find({
            day: currentDay,
            'schedule.teacher': teacherId
        }).populate('schedule.teacher');


        if (timetables.length === 0) {
            console.log('No timetables found for the teacher on the current day');
        }

        let totalMinutes = 0;

        // Calculate total teaching time
        timetables.forEach(timetable => {
            timetable.schedule.forEach(lesson => {
                console.log('Lesson:', lesson);
                if (lesson.teacher._id.toString() === teacherId) {
                    const startMinutes = parseTimeToMinutes(lesson.startTime);
                    const endMinutes = parseTimeToMinutes(lesson.endTime);
                    console.log('Start Minutes:', startMinutes, 'End Minutes:', endMinutes);
                    totalMinutes += (endMinutes - startMinutes);
                    console.log('Total Minutes:', totalMinutes);
                }
            });
        });

        // Convert total minutes to hours and minutes
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        res.status(200).json({ hours, minutes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error calculating total teaching time' });
    }
};


