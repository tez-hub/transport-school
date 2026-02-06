// const { default: mongoose } = require("mongoose");
const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  file: { type: String }, // File URL if uploaded
  text: { type: String }, // If student writes directly
  grade: { type: Number }, // Teacher's grading
  feedback: { type: String }, // Comments from teacher
  submittedAt: { type: Date, default: Date.now },
});
  
module.exports = mongoose.model("Submission", submissionSchema);
  