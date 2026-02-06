const mongoose = require('mongoose');
require('dotenv').config();

const Timetable = require('./models/Timetable');

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/school_system');
        console.log('Connected to DB');

        const timetables = await Timetable.find({});
        console.log(`Found ${timetables.length} timetable documents`);

        if (timetables.length > 0) {
            console.log('Sample document:', JSON.stringify(timetables[0], null, 2));
        }

        const byStream = await Timetable.find({ classLevel: 1, stream: 'A' });
        console.log(`Found ${byStream.length} documents for Class 1 Stream A`);

        process.exit(0);
    } catch (err) {
        console.error('Check failed:', err);
        process.exit(1);
    }
};

checkDB();
