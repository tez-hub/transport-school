const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const User = require('../models/User');

// Mark attendance for a student
// exports.markAttendance = async (req, res) => {
//     try {
//         const { studentId, status } = req.body; // Expecting studentId and status (Present/Absent) from the request

//         // Find the student by ID
//         const student = await Student.findById(studentId);

//         if (!student) {
//             return res.status(404).json({ message: 'Student not found' });
//         }

//         // Create a new attendance record
//         const attendanceRecord = {
//             date: new Date(),
//             status: status || 'Absent' // Default to 'Absent' if status is not provided
//         };

//         // Add the attendance record to the student
//         student.attendance.push(attendanceRecord);

//         // Save the student with the new attendance record
//         await student.save();

//         res.status(200).json({ message: 'Attendance marked successfully', student });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error', error });
//     }
// };


exports.markAttendance = async (req, res) => {
  try {
    const { studentId, status } = req.body; // Expecting studentId and status (Present/Absent)
    const teacherId = req.user._id; // Assuming `req.user` holds the logged-in teacher's ID

    // Find the student by ID and populate the classTeacher
    const student = await Student.findById(studentId).populate("classTeacher");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Check if the logged-in teacher is the class teacher for this student
    if (student.classTeacher._id.toString() !== teacherId.toString()) {
      return res.status(403).json({ message: "Only the class teacher can mark attendance for this class." });
    }

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split("T")[0];

    // Check if an attendance record already exists for today
    const alreadyMarked = student.attendance.some((record) => {
      return record.date.toISOString().split("T")[0] === today;
    });

    if (alreadyMarked) {
      return res.status(400).json({ message: "Attendance already marked for today." });
    }

    // Create a new attendance record
    const attendanceRecord = {
      date: new Date(),
      status: status || "Absent", // Default to 'Absent' if status is not provided
      term: req.body.term,
      academicYear: req.body.academicYear
    };

    // Add the attendance record to the student
    student.attendance.push(attendanceRecord);

    // Save the student with the new attendance record
    await student.save();

    res.status(200).json({ message: "Attendance marked successfully", student });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};



// Get attendance records for a student
exports.getAttendance = async (req, res) => {
  try {
    const { studentId } = req.params; // Expecting studentId from the request params

    // Find the student by ID and only populate the attendance field
    const student = await Student.findById(studentId).select('attendance');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json(student.attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Update attendance for a specific date
exports.updateAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { date, status } = req.body;

    console.log(`[DEBUG] Updating attendance for student ${studentId}, date: ${date}, new status: ${status}`);

    const student = await Student.findById(studentId);
    if (!student) {
      console.log(`[DEBUG] Student ${studentId} not found`);
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const searchDateStr = new Date(date).toISOString().split('T')[0];

    // Find the attendance record for the specific date
    const attendanceRecord = student.attendance.find(record => {
      if (!record.date) return false;
      try {
        const recordDateStr = new Date(record.date).toISOString().split('T')[0];
        return recordDateStr === searchDateStr;
      } catch (e) {
        console.error(`[DEBUG] Error parsing date for record:`, record.date);
        return false;
      }
    });

    if (!attendanceRecord) {
      console.log(`[DEBUG] Attendance record not found for date ${searchDateStr}`);
      return res.status(404).json({ message: 'Attendance record not found for the given date' });
    }

    // Update the attendance status
    attendanceRecord.status = status || 'Absent';

    // Save the student with the updated attendance record
    await student.save();

    console.log(`[DEBUG] Attendance updated successfully for ${student.name}`);
    res.status(200).json({ message: 'Attendance updated successfully', student });
  } catch (error) {
    console.error('[DEBUG] Server error in updateAttendance:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Get attendance for a class or all students
exports.getClassAttendance = async (req, res) => {
  try {
    const { classLevel, date } = req.query; // Expect classLevel and date from query params

    let query = {};

    if (classLevel) {
      query.classLevel = classLevel;
    }

    // Find students with attendance for the specified class and date
    const students = await Student.find(query).select('name attendance');

    // Filter attendance records by date
    const filteredStudents = students.map(student => {
      return {
        name: student.name,
        attendance: student.attendance.filter(record =>
          record.date.toISOString().split('T')[0] === new Date(date).toISOString().split('T')[0]
        )
      };
    });

    res.status(200).json(filteredStudents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};


// TeacherController.js

// const Student = require('../models/Student');

exports.getClassAttendanceRecord = async (req, res) => {
  const { classLevel, stream } = req.params; // extract classLevel and stream from params
  // const teacherId = req.user._id; // assuming the teacher ID is available in req.user (e.g., after authentication)

  try {
    // Fetch students from the teacher's assigned class
    const students = await Student.find({ classLevel, stream })
      .populate('parent', 'firstName lastName phone email');

    if (!students.length) {
      return res.status(404).json({ message: 'No students found for this class.' });
    }

    // Prepare the attendance data to be returned
    const attendanceData = students.map(student => ({
      studentName: student.name,
      classLevel: student.classLevel,
      stream: student.stream,
      attendance: student.attendance // return the attendance array
    }));

    res.status(200).json(attendanceData);
  } catch (error) {
    console.error('Error fetching attendance!!:', error);
    res.status(500).json({ message: 'Failed to fetch attendance!!.' });
  }
};



// exports.markBulkAttendance = async (req, res) => {

//   const { teacherId } = req.params
//   try {
//     const { attendance } = req.body; // Array of { studentId, status }
//     //const teacherId = req.user._id; // Assuming you have teacher info in req.user from authentication middleware

//     // Fetch teacher's assigned classLevel and stream
//     const teacher = await Teacher.findById(teacherId);
//     console.log(teacher)
//     if (!teacher) {
//       return res.status(403).json({ message: "Unauthorized access" });
//     }

//     const { classLevel, stream } = teacher;

//     // Loop through each attendance entry
//     for (const entry of attendance) {
//       const student = await Student.findById(entry.studentId);

//       // Verify that student is in the same classLevel and stream as the teacher
//       if (student && student.classLevel === classLevel && student.stream === stream) {
//         const attendanceRecord = {
//           date: new Date(),
//           status: entry.status,
//         };

//         student.attendance.push(attendanceRecord);
//         await student.save();
//       }
//     }

//     res.status(200).json({ message: "Attendance marked successfully" });
//   } catch (error) {
//     console.error("Error marking bulk attendance:", error);
//     res.status(500).json({ message: "Failed to mark attendance" });
//   }
// };



exports.markBulkAttendance = async (req, res) => {
  const { teacherId } = req.params;
  console.log('[DEBUG] Starting markBulkAttendance for teacherId:', teacherId);

  try {
    const { attendance } = req.body;

    if (!attendance || !Array.isArray(attendance)) {
      console.log('[DEBUG] Missing or invalid attendance array in req.body');
      return res.status(400).json({ message: "Attendance data is required as an array" });
    }

    console.log('[DEBUG] Attendance data received:', attendance.length, 'records');

    // Fetch teacher details to verify class assignment
    const teacher = await Teacher.findOne({ user: teacherId });
    if (!teacher) {
      console.log('[DEBUG] Teacher profile NOT FOUND for userId:', teacherId);
      return res.status(403).json({ message: "Unauthorized access - Teacher profile not found" });
    }

    console.log('[DEBUG] Teacher found for class:', teacher.classLevel, teacher.stream);
    const { classLevel, stream } = teacher;

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split("T")[0];

    let updatedCount = 0; // Track successful attendance updates

    for (const entry of attendance) {
      if (!entry.studentId) continue;

      const student = await Student.findById(entry.studentId);

      if (!student) {
        console.log('[DEBUG] Student NOT FOUND for ID:', entry.studentId);
        continue;
      }

      // Verify that student belongs to the teacher's classLevel & stream
      if (student.classLevel === classLevel && student.stream === stream) {
        // Check if an attendance record already exists for today
        const alreadyMarked = student.attendance.some((record) => {
          if (!record.date) return false;
          return new Date(record.date).toISOString().split("T")[0] === today;
        });

        if (!alreadyMarked) {
          console.log('[DEBUG] Pushing attendance record for:', student.name);

          await Student.updateOne(
            { _id: entry.studentId },
            {
              $push: {
                attendance: {
                  date: new Date(),
                  status: entry.status || "Absent",
                  term: req.body.term,
                  academicYear: req.body.academicYear
                }
              }
            }
          );

          updatedCount++; // Increment successful updates
        } else {
          console.log('[DEBUG] Attendance already marked today for:', student.name);
        }
      } else {
        console.log(`[DEBUG] Class/Stream MISMATCH for student ${student.name}: S(${student.classLevel}${student.stream}) vs T(${classLevel}${stream})`);
      }
    }

    if (updatedCount === 0) {
      return res.status(400).json({ message: "Attendance already marked for all students today or no matching students found." });
    }

    res.status(200).json({ message: `Attendance marked successfully for ${updatedCount} students.` });
  } catch (error) {
    console.error("Error in markBulkAttendance:", error);
    res.status(500).json({
      message: "Failed to mark attendance",
      error: error.message,
      stack: error.stack
    });
  }
};



exports.getAttendancePercentage = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    const students = await Student.find().populate('parent bus');

    // Calculate attendance percentage for each student
    const studentsWithAttendancePercentage = students.map(student => {
      let attendanceRecords = student.attendance;

      if (term) attendanceRecords = attendanceRecords.filter(r => r.term === parseInt(term));
      if (academicYear) attendanceRecords = attendanceRecords.filter(r => r.academicYear === parseInt(academicYear));

      const totalDays = attendanceRecords.length;
      const presentDays = attendanceRecords.filter(record => record.status === 'Present').length;
      const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      return {
        _id: student._id,
        name: student.name,
        classLevel: student.classLevel,
        attendancePercentage: attendancePercentage.toFixed(2), // Limit to 2 decimal places
      };
    });

    res.json(studentsWithAttendancePercentage);
  } catch (error) {
    console.error('Error calculating attendance percentage:', error);
    res.status(500).json({ message: 'Failed to calculate attendance percentage' });
  }
};


exports.getSchoolAttendancePercentage = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    const students = await Student.find();

    let totalAttendanceDays = 0;
    let totalPresentDays = 0;

    // Loop through each student's attendance
    students.forEach(student => {
      let attendanceRecords = student.attendance;

      if (term) attendanceRecords = attendanceRecords.filter(r => r.term === parseInt(term));
      if (academicYear) attendanceRecords = attendanceRecords.filter(r => r.academicYear === parseInt(academicYear));

      totalAttendanceDays += attendanceRecords.length; // Count total attendance records
      totalPresentDays += attendanceRecords.filter(record => record.status === 'Present').length; // Count days present
    });

    const schoolAttendancePercentage = totalAttendanceDays > 0
      ? (totalPresentDays / totalAttendanceDays) * 100
      : 0;

    res.json({
      schoolAttendancePercentage: schoolAttendancePercentage.toFixed(2),
      totalPresentDays,
      totalAttendanceDays
    });
  } catch (error) {
    console.error('Error calculating school attendance percentage:', error);
    res.status(500).json({ message: 'Failed to calculate school attendance percentage' });
  }
};



// exports.getSchoolAttendancePercentage = async (req, res) => {
//   try {
//       const students = await Student.find();

//       let totalAttendanceDays = 0;
//       let totalPresentDays = 0;

//       // Loop through each student's attendance
//       students.forEach(student => {
//           totalAttendanceDays += student.attendance.length; // Count total attendance records
//           totalPresentDays += student.attendance.filter(record => record.status === 'Present').length; // Count days present
//       });

//       const totalAbsentDays = totalAttendanceDays - totalPresentDays; // Calculate absent days

//       const schoolAttendancePercentage = totalAttendanceDays > 0
//           ? (totalPresentDays / totalAttendanceDays) * 100
//           : 0;

//       // Respond with present, absent, and total days along with the percentage
//       res.json({
//           schoolAttendancePercentage: schoolAttendancePercentage.toFixed(2),
//           totalPresentDays,
//           totalAbsentDays, // Include absent days in the response
//           totalAttendanceDays
//       });
//   } catch (error) {
//       console.error('Error calculating school attendance percentage:', error);
//       res.status(500).json({ message: 'Failed to calculate school attendance percentage' });
//   }
// };



exports.getAttendancePercentagePerDay = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    // Fetch all students and their attendance and gender
    const students = await Student.find().select('attendance gender');

    const attendanceByDate = {};

    // Loop through all students and their attendance records
    students.forEach(student => {
      student.attendance.forEach(record => {
        // Filter by term and academic year if provided
        if (term && record.term !== parseInt(term)) return;
        if (academicYear && record.academicYear !== parseInt(academicYear)) return;

        const date = record.date.toISOString().split('T')[0]; // Get the date without the time part

        if (!attendanceByDate[date]) {
          attendanceByDate[date] = {
            malePresent: 0, maleTotal: 0,
            femalePresent: 0, femaleTotal: 0,
            present: 0, total: 0
          };
        }

        // Update counts based on gender and status
        attendanceByDate[date].total += 1;
        if (student.gender === 'M') {
          attendanceByDate[date].maleTotal += 1;
          if (record.status === 'Present') {
            attendanceByDate[date].malePresent += 1;
            attendanceByDate[date].present += 1;
          }
        } else if (student.gender === 'F') {
          attendanceByDate[date].femaleTotal += 1;
          if (record.status === 'Present') {
            attendanceByDate[date].femalePresent += 1;
            attendanceByDate[date].present += 1;
          }
        } else {
          // General count if gender is missing or different
          if (record.status === 'Present') {
            attendanceByDate[date].present += 1;
          }
        }
      });
    });

    // Calculate attendance percentage per day
    const attendancePercentageByDate = Object.keys(attendanceByDate).map(date => {
      const { present, total, malePresent, maleTotal, femalePresent, femaleTotal } = attendanceByDate[date];
      const percentage = total > 0 ? (present / total) * 100 : 0;
      const malePercentage = maleTotal > 0 ? (malePresent / maleTotal) * 100 : 0;
      const femalePercentage = femaleTotal > 0 ? (femalePresent / femaleTotal) * 100 : 0;

      return {
        date,
        attendancePercentage: percentage.toFixed(2),
        maleAttendance: malePercentage.toFixed(2),
        femaleAttendance: femalePercentage.toFixed(2),
        present,
        total,
        malePresent,
        maleTotal,
        femalePresent,
        femaleTotal
      };
    });

    res.json(attendancePercentageByDate);
  } catch (error) {
    console.error('Error calculating attendance percentage per day:', error);
    res.status(500).json({ message: 'Failed to calculate attendance percentage per day' });
  }
};

// const Student = require('../models/Student'); // Import your Student model

exports.getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.params.id; // Get the student's ID from the request parameters

    // Find the student by ID and select only the attendance field
    const student = await Student.findById(studentId).select('attendance');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Calculate present, absent, and total days
    const totalDays = student.attendance.length;
    const presentDays = student.attendance.filter((record) => record.status === 'Present').length;
    const absentDays = totalDays - presentDays; // Total days minus present days

    // Return attendance data
    return res.json({
      presentDays,
      absentDays,
      totalDays,
    });
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    return res.status(500).json({ message: 'Failed to fetch student attendance' });
  }
};


// Get all staff members for attendance
exports.getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ['teacher', 'clerk', 'bus_driver', 'admin'] }
    }).select('firstName lastName email role phone attendance');
    res.status(200).json(staff);
  } catch (error) {
    console.error('Error fetching staff list:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mark bulk attendance for staff
exports.markStaffBulkAttendance = async (req, res) => {
  try {
    const { date, attendance } = req.body; // date (string), attendance: { userId: status }

    const targetDate = new Date(date).toISOString().split('T')[0];

    const userIds = Object.keys(attendance);
    const users = await User.find({ _id: { $in: userIds } });

    const alreadyMarked = [];
    for (const user of users) {
      const exists = user.attendance.some(record =>
        record.date.toISOString().split('T')[0] === targetDate
      );
      if (exists) {
        alreadyMarked.push(`${user.firstName} ${user.lastName}`);
      }
    }

    if (alreadyMarked.length > 0) {
      return res.status(400).json({
        message: `Attendance already marked for: ${alreadyMarked.join(', ')} on this date.`
      });
    }

    for (const user of users) {
      const status = attendance[user._id.toString()];
      user.attendance.push({
        date: new Date(date),
        status,
        term: req.body.term,
        academicYear: req.body.academicYear
      });
      await user.save();
    }

    res.status(200).json({ message: 'Staff attendance marked successfully' });
  } catch (error) {
    console.error('Error marking staff attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get staff attendance percentage
exports.getStaffAttendancePercentage = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    const staff = await User.find({
      role: { $in: ['teacher', 'clerk', 'bus_driver', 'admin'] }
    });

    let totalAttendanceDays = 0;
    let totalPresentDays = 0;

    staff.forEach(member => {
      let attendanceRecords = member.attendance;

      if (term) attendanceRecords = attendanceRecords.filter(r => r.term === parseInt(term));
      if (academicYear) attendanceRecords = attendanceRecords.filter(r => r.academicYear === parseInt(academicYear));

      totalAttendanceDays += attendanceRecords.length;
      totalPresentDays += attendanceRecords.filter(record => record.status === 'Present').length;
    });

    const staffAttendancePercentage = totalAttendanceDays > 0
      ? (totalPresentDays / totalAttendanceDays) * 100
      : 0;

    res.json({
      staffAttendancePercentage: staffAttendancePercentage.toFixed(2),
      totalPresentDays,
      totalAttendanceDays
    });
  } catch (error) {
    console.error('Error calculating staff attendance percentage:', error);
    res.status(500).json({ message: 'Failed to calculate staff attendance percentage' });
  }
};
