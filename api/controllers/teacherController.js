const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const User = require('../models/User');
const Performance = require('../models/Performance');
const Timetable = require('../models/Timetable');
const sendSms = require('../utils/smsUtils');
const bcrypt = require('bcryptjs');

// Get all teachers
exports.getAllTeachers = async (req, res) => {
    try {
        // Find users where the role is 'teacher'
        const users = await User.find({ role: 'teacher' }).lean();

        // Find all records in the Teacher collection to get class assignments
        const teacherRecords = await Teacher.find().lean();

        // Combine User data with Teacher assignment data
        const teachers = users.map(user => {
            const assignment = teacherRecords.find(t => t.user.toString() === user._id.toString());
            return {
                ...user,
                teacherInfo: assignment || null
            };
        });

        res.status(200).json(teachers);
    } catch (error) {
        console.error('Error fetching teachers:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a new teacher
exports.createTeacher = async (req, res) => {
    const { firstName, lastName, email, phone, idNo } = req.body;

    try {
        // 1. Check if user already exists
        const userExists = await User.findOne({
            $or: [{ email: email || 'nevermatch@email.com' }, { phone }]
        });

        if (userExists) {
            return res.status(400).json({ message: 'User with this email or phone already exists' });
        }

        // 2. Hash the password (using idNo as temporary password)
        const password = idNo.toString();
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create User record
        const user = await User.create({
            firstName,
            lastName,
            email,
            phone,
            idNo,
            password: hashedPassword,
            role: 'teacher'
        });

        // 4. Send SMS notification
        const message = `Welcome to EduControl, ${firstName}. Your teacher account has been created. Login with your phone number and temporary password: ${password}.`;
        const smsSent = await sendSms(phone, message);

        if (!smsSent) {
            console.warn(`[WARN] Teacher created but SMS failed to send to ${phone}`);
        }

        res.status(201).json({
            message: 'Teacher recruited successfully',
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error recruiting teacher:', error);
        res.status(500).json({ message: 'Server error during teacher recruitment', error: error.message });
    }
};

exports.getLimitedTeachers = async (req, res) => {
    try {
        // Find users where the role is 'teacher' and limit to 7 results
        const teachers = await User.find({ role: 'teacher' }, 'name email _id idNo phone')
            .limit(7); // Limit to 7 teachers
        res.status(200).json(teachers);
    } catch (error) {
        console.error('Error fetching limited teachers:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Get a specific teacher by ID
exports.getTeacherById = async (req, res) => {
    const { teacherId } = req.params;

    try {
        // Find the user details
        const user = await User.findOne({ _id: teacherId, role: 'teacher' }, 'firstName lastName email _id idNo phone attendance');

        if (!user) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        // Find the teacher details (classLevel, stream)
        const teacher = await Teacher.findOne({ user: teacherId });

        res.status(200).json({
            ...user._doc,
            teacherInfo: teacher || null
        });
    } catch (error) {
        console.error('Error fetching teacher by ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.markAttendance = async (req, res) => {
    const { classId, attendance } = req.body;  // attendance should be an array of student IDs and their statuses

    try {
        const classObj = await Class.findById(classId);

        if (!classObj) {
            return res.status(404).json({ message: 'Class not found' });
        }

        attendance.forEach(async ({ studentId, status }) => {
            const student = await Student.findById(studentId);
            if (student) {
                // Mark attendance for the student
                student.attendance.push({ date: new Date(), status });
                await student.save();
            }
        });

        res.json({ message: 'Attendance marked successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};



// Controller to get all students in a class assigned to a specific teacher
exports.getStudentsByTeacherId = async (req, res) => {
    const { teacherId } = req.params;

    try {
        // Find the teacher by ID
        const teacher = await Teacher.findOne({ user: teacherId });

        // If teacher is not found, return an error
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        // Find students in the same classLevel and stream as the teacher
        const students = await Student.find({
            classLevel: teacher.classLevel,
            stream: teacher.stream
        }).populate('parent', 'firstName lastName phone');

        // Return the list of students
        res.status(200).json({ students });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};



exports.getTeacherByClass = async (req, res) => {

    try {
        const teacher = await Teacher.findOne({ classLevel: req.params.classLevel, stream: req.params.stream })
            .populate('user', 'firstName lastName email phone');

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        res.json(teacher);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTeacherByUserId = async (req, res) => {
    const { user } = req.params;
    try {
        // console.log(request.params.id)
        const teacher = await Teacher.findOne({ user: user });

        if (!teacher) {
            return res.status(404).json({ message: "Teacher not found" })
        }

        res.json(teacher)
    } catch (error) {
        res.status(500).json({ message: "Server erroer", error })
    }
}
const AdminSetting = require('../models/AdminSetting');

exports.getTeacherDashboardStats = async (req, res) => {
    try {
        const teacherId = req.user._id;

        // 0. Get Admin Settings
        const settings = await AdminSetting.findOne();
        const canAddResults = settings ? settings.canAddResults : false;

        // 1. Get Teacher Info (Assigned Class)
        const teacher = await Teacher.findOne({ user: teacherId });
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher assignment not found' });
        }

        // 2. Get Student Count for the assigned class
        const studentCount = await Student.countDocuments({
            classLevel: teacher.classLevel,
            stream: teacher.stream
        });

        // 3. Get Today's Schedule for the teacher
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const today = days[new Date().getDay()];

        const todaySchedule = await Timetable.find({
            day: today,
            'schedule.teacher': teacherId
        }).lean();

        // Flatten and filter schedule items specifically for this teacher
        const teacherTodaySessions = todaySchedule.flatMap(t =>
            t.schedule
                .filter(s => s.teacher.toString() === teacherId.toString())
                .map(s => ({
                    ...s,
                    classLevel: t.classLevel,
                    stream: t.stream
                }))
        ).sort((a, b) => a.startTime.localeCompare(b.startTime));

        // 4. Calculate Performance (Avg GPA) for the class
        const students = await Student.find({
            classLevel: teacher.classLevel,
            stream: teacher.stream
        }).select('_id');
        const studentIds = students.map(s => s._id);

        const performances = await Performance.find({
            student: { $in: studentIds }
        });

        let avgGPA = 0;
        if (performances.length > 0) {
            const allScores = performances.flatMap(p => p.subjects.map(s => s.score));
            const totalScore = allScores.reduce((sum, score) => sum + score, 0);
            const totalSubjects = allScores.length;
            avgGPA = totalSubjects > 0 ? (totalScore / totalSubjects) : 0;
            // Mocking a GPA calculation from percentage (e.g., 90% -> 3.6)
            avgGPA = (avgGPA / 25).toFixed(2);
        }

        // 5. Attendance Today for the class
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const attendanceCount = await Student.countDocuments({
            classLevel: teacher.classLevel,
            stream: teacher.stream,
            'attendance.date': { $gte: todayStart, $lte: todayEnd },
            'attendance.status': 'Present'
        });

        const attendancePercentage = studentCount > 0 ? Math.round((attendanceCount / studentCount) * 100) : 0;

        // 6. Access Control Flags
        const now = new Date();
        const dayOfWeek = now.getDay();
        const hour = now.getHours();

        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // 0 is Sunday, 6 is Saturday
        const isAfterHours = hour >= 17 || hour < 7; // Outside 7 AM - 5 PM

        // Check if the teacher themselves is clocked in
        const teacherAttendance = req.user.attendance || [];
        const isClockedIn = teacherAttendance.some(record => {
            const recordDate = new Date(record.date);
            return recordDate >= todayStart && recordDate <= todayEnd && record.status === 'Present';
        });

        res.status(200).json({
            teacherName: `${req.user.firstName} ${req.user.lastName}`,
            assignedClass: {
                level: teacher.classLevel,
                stream: teacher.stream
            },
            studentCount,
            todaySessions: teacherTodaySessions,
            performance: {
                avgGPA: parseFloat(avgGPA),
                attendanceToday: attendancePercentage
            },
            accessControl: {
                isClockedIn,
                isWeekend,
                isAfterHours,
                canAddResults
            }
        });
    } catch (error) {
        console.error('Error fetching teacher dashboard stats:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
