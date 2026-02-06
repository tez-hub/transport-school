const Event = require('../models/Event');

const createEvent = async (req, res) => {
    const { title, description, startDate, endDate, location, creatorId, participants, allowedRoles } = req.body;

    try {
        const event = new Event({
            title,
            description,
            startDate,
            endDate,
            location,
            creator: creatorId,  // The admin or user creating the event
            participants,  // List of specific users (optional)
            allowedRoles,  // Roles of users allowed to participate (optional)
        });

        await event.save();
        res.status(201).json({ message: 'Event created successfully', event });
    } catch (error) {
        res.status(500).json({ message: 'Error creating event', error });
    }
};

// const Event = require('../models/Event');

const getEventsForUser = async (req, res) => {
    const userId = req.user._id;
    const userRole = req.user.role;

    try {
        const events = await Event.find({
            $or: [
                { participants: userId },  // Specific participants
                { allowedRoles: userRole },  // Events intended for the user's role
            ]
        });

        res.status(200).json({ events });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching events', error });
    }
};

module.exports = { getEventsForUser, createEvent };
