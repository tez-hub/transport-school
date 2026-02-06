const User = require('../models/User');
const Student = require('../models/Student');
const Announcement = require('../models/Announcement');
const sendSms = require('../utils/smsUtils');

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Announcement.find({
            $or: [
                { recipients: req.user._id },
                { recipientRoles: req.user.role }
            ]
        }).populate('sender', 'firstName lastName').sort({ createdAt: -1 });

        res.status(200).json(notifications);
    } catch (error) {
        console.error('Fetch Notifications Error:', error);
        res.status(500).json({ message: 'Server error while fetching notifications' });
    }
};

exports.sendBulkSms = async (req, res) => {
    const { recipientGroup, content } = req.body;

    if (!recipientGroup || !content) {
        return res.status(400).json({ message: 'Recipient group and content are required' });
    }

    try {
        let phoneNumbers = [];

        if (recipientGroup === 'All Parents') {
            const parents = await User.find({ role: 'parent' }).select('phone');
            phoneNumbers = parents.map(p => p.phone);
        } else if (recipientGroup === 'All Teachers') {
            const teachers = await User.find({ role: 'teacher' }).select('phone');
            phoneNumbers = teachers.map(t => t.phone);
        } else if (recipientGroup === 'Staff Only') {
            const staff = await User.find({ role: { $ne: 'parent' } }).select('phone');
            phoneNumbers = staff.map(s => s.phone);
        } else if (recipientGroup.includes('Grade')) {
            const match = recipientGroup.match(/Grade\s+(\d+)(?:\s+([A-Z]))?\s+Parents/);
            if (match) {
                const classLevel = parseInt(match[1]);
                const stream = match[2];

                const filter = { classLevel };
                if (stream) filter.stream = stream;

                const students = await Student.find(filter).populate('parent', 'phone');
                phoneNumbers = students.map(s => s.parent?.phone).filter(p => p);
            }
        }

        // Remove duplicates and empty numbers
        phoneNumbers = [...new Set(phoneNumbers.filter(p => p))];

        console.log(`Attempting to send bulk SMS to ${phoneNumbers.length} recipients in group: ${recipientGroup}`);

        // Sending SMS in parallel (or sequential if gateway has limits, but here we assume parallel is okay for simulation)
        const results = await Promise.all(phoneNumbers.map(phone => sendSms(phone, content)));

        const successCount = results.filter(r => r).length;

        res.status(200).json({
            message: `Bulk SMS processing complete.`,
            total: phoneNumbers.length,
            success: successCount,
            failed: phoneNumbers.length - successCount
        });
    } catch (error) {
        console.error('Bulk SMS Error:', error);
        res.status(500).json({ message: 'Server error while sending bulk SMS' });
    }
};

exports.sendPushAlert = async (req, res) => {
    const { title, content, recipientGroup } = req.body;

    if (!title || !content || !recipientGroup) {
        return res.status(400).json({ message: 'Title, content, and recipient group are required' });
    }

    try {
        let recipientRoles = [];
        let recipients = [];

        if (recipientGroup === 'All Parents') {
            recipientRoles = ['parent'];
        } else if (recipientGroup === 'All Teachers') {
            recipientRoles = ['teacher'];
        } else if (recipientGroup === 'Staff Only') {
            recipientRoles = ['admin', 'teacher', 'clerk', 'bus_driver'];
        } else if (recipientGroup.includes('Grade')) {
            // Target parents of a specific grade or class
            const match = recipientGroup.match(/Grade\s+(\d+)(?:\s+([A-Z]))?\s+Parents/);
            if (match) {
                const classLevel = parseInt(match[1]);
                const stream = match[2];

                const filter = { classLevel };
                if (stream) filter.stream = stream;

                const students = await Student.find(filter).select('parent');
                recipients = [...new Set(students.map(s => s.parent?.toString()).filter(id => id))];
                recipientRoles = []; // Use only specific recipients
            }
        } else {
            recipientRoles = ['parent', 'teacher', 'admin'];
        }

        const announcement = new Announcement({
            title,
            content,
            sender: req.user._id,
            recipientRoles,
            recipients: recipients.length > 0 ? recipients : undefined
        });

        await announcement.save();

        res.status(201).json({
            message: 'Push Alert saved as announcement',
            announcement
        });
    } catch (error) {
        console.error('Push Alert Error:', error);
        res.status(500).json({ message: 'Server error while saving push alert' });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        await Announcement.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('Delete Notification Error:', error);
        res.status(500).json({ message: 'Server error while deleting notification' });
    }
};
