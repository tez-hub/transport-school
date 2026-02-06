const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
    },
    lastName: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true, // Ensure phone numbers are unique
    },
    idNo: {
        type: Number,
        required: true,
    },
    email: {
        type: String,
        unique: true, // Allow email to be optional but still unique if provided
        sparse: true, // This ensures unique constraint works with optional fields
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['admin', 'parent', 'teacher', 'clerk', 'bus_driver', 'student'],
        required: true,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    attendance: [
        {
            date: { type: Date, default: Date.now },
            status: { type: String, enum: ['Present', 'Absent', 'Late'], default: 'Absent' },
            term: { type: Number },
            academicYear: { type: Number }
        }
    ],
    // salary: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Salary',
    //     required: function () {
    //         return ['teacher', 'admin', 'clerk'].includes(this.role);
    //     },
    // }
    // salary: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Salary', // Reference to the Salary model
    //     required: function () {
    //         return this.role === 'teacher' || this.role === 'admin';
    //     }, // Only required for users with roles that have salary
    // }
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);



