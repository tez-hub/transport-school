const express = require('express');

const { registerUser, authUser, getUsers, getAdminUsersCount, getUsersCount, getParentUsersCount, getDriverUsersCount, getDriverUsers, getUserById, getTeacherUsersCount, changePassword, forgotPassword, resetPassword, getParentUsers } = require('../controllers/authController');
const { registerParent } = require('../controllers/parentController');
const User = require('../models/User');

const router = express.Router();

router.post('/register', registerUser);
router.post('/register-parent', registerParent);
router.post('/login', authUser);
router.put('/change-password/:userId', changePassword)
router.get('/users', getUsers);
router.get('/user/:id', getUserById)

// Forgot Password route
router.post('/forgot-password', forgotPassword);

// Reset Password route
router.put('/reset-password/:resetToken', resetPassword);

router.get('/users-count', getUsersCount);
router.get('/admin-count', getAdminUsersCount);
router.get('/parents-count', getParentUsersCount);

router.get('/teachers-count', getTeacherUsersCount)

router.get('/driver-count', getDriverUsersCount)
router.get('/drivers', getDriverUsers);
router.get('/users/parents', getParentUsers);




// Get all users with role 'parent'
router.get('/parents', async (req, res) => {
    try {
        const parents = await User.find({ role: 'parent' }).select('firstName lastName phone role email');
        // const parents = await User.find()
        res.json(parents);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});


// Get all users with role 'parent'
router.get('/teachers', async (req, res) => {
    try {
        const teacher = await User.find({ role: 'teacher' }).select('lastName email phone idNo firstName');
        // const parents = await User.find()
        res.json(teacher);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;