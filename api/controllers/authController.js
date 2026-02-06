
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendSms = require('../utils/smsUtils');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Register a new user
exports.registerUser = async (req, res) => {
    const { firstName, lastName, idNo, phone, email, password, role } = req.body;


    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }


        const user = await User.create({
            firstName,
            lastName,
            idNo,
            phone,
            email,
            password,
            role
        });


        if (user) {
            console.log(phone)
            const message = `Welcome to our system, ${firstName}. Open https://demo-school-a7vn.onrender.com, temporary password is: ${password}. Please log in and change your password.`;
            const smsSent = await sendSms(phone, message);

            if (!smsSent) {
                return res.status(500).json({ message: 'User created, but failed to send SMS' });
            }

            res.status(201).json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                idNo: user.idNo,
                phone: user.phone,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error!!' });
    }
};


exports.registerUsers = async (req, res) => {
    const { firstName, lastName, idNo, phone, email, password, role } = req.body;

    try {
        // Check if user already exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create the user
        const user = await User.create({
            firstName,
            lastName,
            idNo,
            phone,
            email,
            password, // Let the User model handle hashing
            role
        });

        console.log(user)

        if (user) {
            // Send SMS with the plain password (not hashed) to the user
            const message = `Welcome to our system, ${firstName}. Your temporary password is: ${password}. Use you phone number to log in.`;
            const smsSent = await sendSms(user.phone, message);

            if (!smsSent) {
                return res.status(500).json({ message: 'User created, but failed to send SMS' });
            }

            // Respond with the user details and a token
            res.status(201).json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                idNo: user.idNo,
                phone: user.phone,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error!!' });
    }
};


// // Login a user
// exports.authUser = async (req, res) => {
//     const { email, password } = req.body;

//     try {
//         const user = await User.findOne({ email });

//         if (user && (await user.matchPassword(password))) {
//             res.json({
//                 _id: user._id,
//                 firstName: user.firstName,
//                 lastName: user.lastName,
//                 email: user.email,
//                 role: user.role,
//                 token: generateToken(user._id),
//             });
//         } else {
//             res.status(401).json({ message: 'Invalid email or password' });
//         }
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// };




// Login a user
exports.authUser = async (req, res) => {
    const { identifier, password, email, phone } = req.body;

    try {
        // Allow login using identifier (which could be email or phone) or explicit email/phone for backward compatibility
        const user = await User.findOne({
            $or: [
                { email: identifier || email },
                { phone: identifier || phone }
            ]
        });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials or password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};



// Route to change password
exports.changePassword = async (req, res) => {
    // const userId = req.params
    const { userId } = req.params
    const { currentPassword, newPassword } = req.body;

    console.log(userId)

    try {
        // Find the user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if current password matches
        const isMatch = await bcrypt.compare(currentPassword, user.password);

        console.log(newPassword)
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        // Hash the new password
        console.log(newPassword)
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;

        // Save the updated user
        await user.save();

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


exports.forgotPassword = async (req, res) => {
    const { identifier, email: bodyEmail } = req.body;
    const emailOrPhone = identifier || bodyEmail;

    try {
        const user = await User.findOne({
            $or: [{ email: emailOrPhone }, { phone: emailOrPhone }]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate a reset token
        const resetToken = crypto.randomBytes(20).toString('hex');

        // Set token and expiration time on user model
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour expiry

        await user.save();

        // Send email or SMS with resetToken
        // Use the request host to build the reset URL if available, otherwise fallback
        const host = req.get('origin') || 'http://localhost:5173'; // Assuming default Vite port
        const resetUrl = `${host}/#/reset-password/${resetToken}`;
        const message = `You are receiving this because you (or someone else) has requested the reset of a password. Please go to the following link to reset your password: ${resetUrl}`;

        // Implement email or SMS sending logic
        // If phone is present, send SMS. If not, we'd ideally send email.
        await sendSms(user.phone, message);

        res.status(200).json({ message: 'Reset link sent successfully' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    try {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Token is invalid or expired' });
        }

        // Set the new password - Let the User model handle hashing in pre-save hook
        user.password = newPassword;
        user.resetPasswordToken = undefined; // Clear reset token
        user.resetPasswordExpires = undefined;

        await user.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};



// Get all users
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find()
        // .countDocuments();
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get a user
exports.getUserById = async (req, res) => {
    try {
        const student = await User.findById(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all users count
exports.getUsersCount = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.find()
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};


// Get admin users
exports.getAdminUsersCount = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.find({ role: 'admin' })
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};



// Get the count of teacher users
exports.getTeacherUsersCount = async (req, res) => {
    try {
        // Get the count of users where role is 'teacher'
        const teacherCount = await User.countDocuments({ role: 'teacher' });
        res.json({ count: teacherCount });
    } catch (error) {
        console.error('Error fetching teacher count:', error);
        res.status(500).json({ message: 'Server error' });
    }
};



// Get parent users
exports.getParentUsersCount = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.countDocuments({ role: 'parent' })
        res.json({ count: users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get bus driver users
exports.getDriverUsersCount = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.find({ role: 'bus_driver' }).countDocuments()
        res.json({ count: users });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get bus driver users
exports.getDriverUsers = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.find({ role: 'bus_driver' })
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Get bus driver users
exports.getParentUsers = async (req, res) => {
    try {
        // const users = await User.find().countDocuments();
        const users = await User.find({ role: 'parent' })
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};