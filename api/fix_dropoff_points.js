
const mongoose = require('mongoose');
const DropOffPoint = require('./models/DropOffPoint');
const Student = require('./models/Student');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('Connection Error:', err);
        process.exit(1);
    }
};

const fixPoints = async () => {
    await connectDB();
    try {
        console.log('--- Fixing DropOffPoints ---');

        // Fix Utawala
        const utawala = await DropOffPoint.findOneAndUpdate(
            { location: 'Utawala' },
            { coordinates: { lat: -1.2841, lng: 36.9636 } },
            { new: true }
        );
        if (utawala) console.log('Fixed Utawala:', utawala.coordinates);

        // Fix Dohnholm
        const donholm = await DropOffPoint.findOneAndUpdate(
            { location: 'Dohnholm' },
            { coordinates: { lat: -1.3000, lng: 36.8833 } },
            { new: true }
        );
        if (donholm) console.log('Fixed Dohnholm:', donholm.coordinates);

        // Also update any students linked to these points to have the sync'd dropoffLocation
        console.log('\n--- Syncing Students ---');

        if (utawala) {
            const res = await Student.updateMany(
                { dropOffPoint: utawala._id },
                { dropoffLocation: utawala.coordinates }
            );
            console.log(`Updated ${res.modifiedCount} students linked to Utawala`);
        }

        if (donholm) {
            const res = await Student.updateMany(
                { dropOffPoint: donholm._id },
                { dropoffLocation: donholm.coordinates }
            );
            console.log(`Updated ${res.modifiedCount} students linked to Dohnholm`);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.connection.close();
    }
};

fixPoints();
