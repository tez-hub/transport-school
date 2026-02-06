const Bus = require("../../models/transport/Bus");
const Student = require("../../models/Student");
const mongoose = require('mongoose');


// Create a new bus
exports.createBus = async (req, res) => {
    const { busNumber, driver, capacity } = req.body;

    // Validate input
    if (!busNumber || !driver || !capacity) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if the bus number already exists
        const existingBus = await Bus.findOne({ busNumber });
        if (existingBus) {
            return res.status(400).json({ message: 'Bus with this number already exists' });
        }

        // Create a new bus
        const newBus = new Bus({
            busNumber,
            driver,
            capacity,
            assignedStudents: []  // Start with an empty array of students
        });

        // Save the bus to the database
        await newBus.save();

        res.status(201).json({ message: 'Bus created successfully', bus: newBus });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Assign a bus to a student
exports.assignBusToStudent = async (req, res) => {
    const { studentId, busId, dropOffPointId } = req.body;

    try {
        // Find the student and the bus
        const student = await Student.findById(studentId);
        const bus = await Bus.findById(busId);

        if (!student || !bus) {
            return res.status(404).json({ message: 'Student or Bus not found' });
        }

        // Find drop off point if provided
        let dropOffPoint = null;
        if (dropOffPointId) {
            const DropOffPoint = require('../../models/transport/DropOffPoint');
            dropOffPoint = await DropOffPoint.findById(dropOffPointId);
        }

        // Check if the student is already assigned to a bus
        if (student.bus && student.bus.toString() !== busId) {
            // Remove from old bus first
            const oldBus = await Bus.findById(student.bus);
            if (oldBus) {
                oldBus.assignedStudents = oldBus.assignedStudents.filter(id => id.toString() !== studentId);
                await oldBus.save();
            }
        }

        // Check if the bus has reached capacity if student is NOT already on this bus
        const isAlreadyOnThisBus = bus.assignedStudents.some(id => id.toString() === studentId);
        if (!isAlreadyOnThisBus && bus.assignedStudents.length >= bus.capacity) {
            return res.status(400).json({ message: 'Bus is full' });
        }

        // Assign the bus to the student
        student.bus = busId;
        student.busEnrolled = true;

        if (dropOffPoint) {
            student.dropOffPoint = dropOffPointId;
            student.pickupLocation = dropOffPoint.coordinates;
            student.dropoffLocation = dropOffPoint.coordinates;
        }

        await student.save();

        // Add the student to the bus's assigned students if not already there
        if (!isAlreadyOnThisBus) {
            bus.assignedStudents.push(studentId);
            await bus.save();
        }

        res.json({ message: 'Bus assigned successfully', student, bus });
    } catch (error) {
        console.error('Error in assignBusToStudent:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Remove student from bus when they cancel enrollment
// Remove student from bus
exports.removeStudentFromBus = async (req, res) => {
    const { studentId } = req.params;

    try {
        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.bus) {
            const bus = await Bus.findById(student.bus);
            if (bus) {
                bus.assignedStudents = bus.assignedStudents.filter(id => id.toString() !== studentId);
                await bus.save();
            }
        }

        student.bus = null;
        student.busEnrolled = false;
        student.dropOffPoint = null;
        student.pickupLocation = undefined;
        student.dropoffLocation = undefined;

        await student.save();

        res.json({ message: 'Student removed from bus successfully' });
    } catch (error) {
        console.error('Error in removeStudentFromBus:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Cancel student enrollment (Transport unenrollment)
exports.cancelEnrollment = async (req, res) => {
    const { studentId } = req.params;

    try {
        // Redirect to removeStudentFromBus logic
        // We reuse the same logic here to avoid code duplication
        req.params.studentId = studentId;
        return exports.removeStudentFromBus(req, res);
    } catch (error) {
        console.error('Error in cancelEnrollment:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all buses and their assigned students
exports.getAllBuses = async (req, res) => {
    try {
        const buses = await Bus.find().populate('assignedStudents', 'name');
        res.json(buses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get a specific bus by ID and its assigned students
exports.getBusById = async (req, res) => {
    const { busId } = req.params;

    try {
        const bus = await Bus.findById(busId).populate('assignedStudents', 'name');
        if (!bus) {
            return res.status(404).json({ message: 'Bus not found' });
        }
        res.json(bus);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};



// const Student = require('../models/Student'); // Update the path as per your project structure

// Controller to get all students assigned to a particular bus
exports.getStudentsByBus = async (req, res) => {
    const { busId } = req.params;

    try {
        // Check if busId is provided
        if (!busId) {
            return res.status(400).json({ message: 'Bus ID is required.' });
        }

        // Fetch students assigned to the specified bus
        const students = await Student.find({ bus: busId })
            .populate('parent', 'name email phone')
            .populate('dropOffPoint', 'location coordinates')
            .select('+dropoffLocation +pickupLocation'); // Explicitly include location fields

        // Return the list of students
        res.status(200).json({ success: true, data: students });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
    }
};



/**
 * Get all students enrolled in a specific bus
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.getStudentByBus = async (req, res) => {
    const { busId } = req.params;

    try {
        // Find students whose bus field matches the given busId
        const students = await Student.find({ bus: busId }).populate('bus').populate('parent', 'name');

        if (!students.length) {
            return res.status(404).json({ message: 'No students enrolled in this bus' });
        }

        res.status(200).json({
            success: true,
            data: students,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error. Could not retrieve students.',
        });
    }
};



exports.updateBusLocation = async (req, res) => {
    const { busId, lat, lng } = req.body;

    try {
        const bus = await Bus.findByIdAndUpdate(
            busId,
            { currentLocation: { lat, lng } },
            { new: true }
        );
        if (!bus) return res.status(404).json({ message: 'Bus not found' });
        res.json({ message: 'Bus location updated', bus });
    } catch (err) {
        res.status(500).json({ message: 'Error updating location', error: err.message });
    }
};

// Get the bus assigned to a specific student
exports.getBusByStudentId = async (req, res) => {
    const { studentId } = req.params;

    try {
        const student = await Student.findById(studentId).populate('bus');
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (!student.bus) {
            return res.status(404).json({ message: 'Student not assigned to any bus' });
        }

        res.json(student.bus);
    } catch (error) {
        console.error('Error fetching bus for student:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/**
 * Update bus status and alert message
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.updateBusStatus = async (req, res) => {
    const { busId, status, alertMessage } = req.body;

    try {
        const bus = await Bus.findByIdAndUpdate(
            busId,
            { status, alertMessage },
            { new: true }
        );
        if (!bus) return res.status(404).json({ message: 'Bus not found' });

        res.status(200).json({
            success: true,
            message: 'Bus status updated successfully',
            bus
        });
    } catch (err) {
        console.error('Error updating bus status:', err);
        res.status(500).json({ message: 'Error updating status', error: err.message });
    }
};