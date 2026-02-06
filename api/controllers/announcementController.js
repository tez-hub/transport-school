const Announcement = require('../models/Announcement');
const User = require('../models/User');

exports.createAnnouncement = async (req, res) => {
    const { title, content, senderId, recipients, recipientRoles } = req.body;

    try {
        // Create a new announcement
        const announcement = new Announcement({
            title,
            content,
            sender: senderId,  // The admin or user creating the announcement
            recipients,  // Specific users (optional)
            recipientRoles,  // Roles of users to receive the announcement
        });

        await announcement.save();
        res.status(201).json({ message: 'Announcement created successfully', announcement });
    } catch (error) {
        res.status(500).json({ message: 'Error creating announcement', error });
    }
};


exports.getAnnouncementsForUser = async (req, res) => {
    const userId = req.user._id;
    const userRole = req.user.role;

    try {
        const announcements = await Announcement.find({
            $or: [
                { recipients: userId },  // Direct recipients
                { recipientRoles: userRole },  // Announcements intended for the user's role
            ]
        }).populate('sender', 'firstName lastName').sort({ createdAt: -1 });

        res.status(200).json({ announcements });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching announcements', error });
    }
};

// module.exports = { getAnnouncementsForUser, createAnnouncement };

