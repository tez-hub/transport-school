const express = require("express");
const Assignment = require("../models/Assignment");

exports.createAssignment = async (req, res) => {
    const { title, description, file, classLevel, dueDate } = req.body;

    try {
        const assignment = new Assignment({
        title,
        description,
        file,
        classLevel,
        teacher: req.user._id, // Assuming req.user is set by auth middleware
        dueDate,
        });

        await assignment.save();
        res.status(201).json({ message: "Assignment created successfully", assignment });
    } catch (error) {
        res.status(500).json({ message: "Error creating assignment", error });
    }
}

// Get Assignments (by class)
exports.getAssignmentsByClass = async (req, res) => {
    const classId = req.params.classId; // Assuming classId is passed as a URL parameter

    try {
        const assignments = await Assignment.find({ classLevel: classId })
        .populate("teacher", "firstName lastName") // Populate teacher details
        .exec();

        res.status(200).json({ assignments });
    } catch (error) {
        res.status(500).json({ message: "Error fetching assignments", error });
    }
}

module.exports = router; // Export the router for use in the main app file