const Parent = require('../models/User'); // Assuming Parent model exists
const bcrypt = require('bcrypt');
// const smsService = require('../services/smsService'); // A custom service for sending SMS
const crypto = require('crypto'); // For generating a random password
const User = require('../models/User');
const sendSms = require('../utils/smsUtils');

exports.registerParent = async (req, res) => {
    const {
        firstName,
        lastName,
        idNo,
        email,
        phone,
        password
    } = req.body;

    // Use provided password or generate a temporary one
    const tempPassword = password || crypto.randomBytes(4).toString('hex');
    const pRole = "parent";

    try {
        // Create the parent record
        const parent = new User({
            firstName,
            lastName,
            idNo,
            email,
            phone,
            role: pRole,
            password: tempPassword // User model hashes password in pre-save hook
        });

        await parent.save();

        // Send SMS with credentials if it was a generated password
        if (parent) {
            const message = `Welcome! Your login credentials: Email: ${email || phone}, Password: ${tempPassword}. Open https://demo-school-a7vn.onrender.com to log in.`;
            await sendSms(phone, message);
        }

        res.status(201).json({
            message: 'Parent registered successfully',
            parent: {
                _id: parent._id,
                firstName: parent.firstName,
                lastName: parent.lastName,
                email: parent.email,
                phone: parent.phone
            }
        });

    } catch (error) {
        console.error('Error registering parent:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
