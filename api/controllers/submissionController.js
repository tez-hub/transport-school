const express = require("express");
const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");

// createSubmission
// getSubmissionsByAssignment
// gradeSubmission
// getSubmissionsByStudent
// getAllSubmissions
// gradeSubmission
// getSubmissionsByStudent







exports.createSubmission = async (req, res) => {
    const { assignmentId, file, text } = req.body; // Assuming file is sent in the request body

    try {
        // Check if the assignment exists
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        // Create a new submission
        const submission = new Submission({
            assignment: assignmentId,
            student: req.user._id, // Assuming req.user is set by auth middleware
            file,
            text
        });

        await submission.save();
        res.status(201).json({ message: "Submission created successfully", submission });
    } catch (error) {
        res.status(500).json({ message: "Error creating submission", error });
    }
}

// Get Submissions for a specific Assignment
exports.getSubmissionsByAssignment = async (req, res) => {
    const assignmentId = req.params.assignmentId; // Assuming assignmentId is passed as a URL parameter

    try {
        // Check if the assignment exists
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        // Fetch submissions for the assignment
        const submissions = await Submission.find({ assignment: assignmentId })
            .populate("student", "firstName lastName") // Populate student details
            .exec();

        res.status(200).json({ submissions });
    } catch (error) {
        res.status(500).json({ message: "Error fetching submissions", error });
    }
}

// Grade Submission
exports.gradeSubmission = async (req, res) => {
    const submissionId = req.params.submissionId; // Assuming submissionId is passed as a URL parameter
    const { grade } = req.body; // Assuming grade is sent in the request body

    try {
        // Check if the submission exists
        const submission = await Submission.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ message: "Submission not found" });
        }

        // Update the submission with the grade
        submission.grade = grade;
        await submission.save();

        res.status(200).json({ message: "Submission graded successfully", submission });
    } catch (error) {
        res.status(500).json({ message: "Error grading submission", error });
    }
}

// Get Submissions by Student
exports.getSubmissionsByStudent = async (req, res) => {
    const studentId = req.params.studentId; // Assuming studentId is passed as a URL parameter

    try {
        // Fetch submissions for the student
        const submissions = await Submission.find({ student: studentId })
            .populate("assignment") // Populate assignment details
            .exec();

        res.status(200).json({ submissions });
    } catch (error) {
        res.status(500).json({ message: "Error fetching submissions", error });
    }
}

// Get All Submissions
exports.getAllSubmissions = async (req, res) => {
    try {
        // Fetch all submissions
        const submissions = await Submission.find()
            .populate("assignment") // Populate assignment details
            .populate("student", "firstName lastName") // Populate student details
            .exec();

        res.status(200).json({ submissions });
    } catch (error) {
        res.status(500).json({ message: "Error fetching submissions", error });
    }
}

// Grade Submission
exports.gradeSubmission = async (req, res) => {
    const submissionId = req.params.submissionId; // Assuming submissionId is passed as a URL parameter
    const { grade } = req.body; // Assuming grade is sent in the request body

    try {
        // Check if the submission exists
        const submission = await Submission.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ message: "Submission not found" });
        }

        // Update the submission with the grade
        submission.grade = grade;
        await submission.save();

        res.status(200).json({ message: "Submission graded successfully", submission });
    } catch (error) {
        res.status(500).json({ message: "Error grading submission", error });
    }
}

// Get Submissions by Student
exports.getSubmissionsByStudent = async (req, res) => {
    const studentId = req.params.studentId; // Assuming studentId is passed as a URL parameter

    try {
        // Fetch submissions for the student
        const submissions = await Submission.find({ student: studentId })
            .populate("assignment") // Populate assignment details
            .exec();

        res.status(200).json({ submissions });
    } catch (error) {
        res.status(500).json({ message: "Error fetching submissions", error });
    }
}