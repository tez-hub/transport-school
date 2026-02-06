
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Bus = require('./models/Bus');
const User = require('./models/User');
const DropOffPoint = require('./models/DropOffPoint');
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

const verifyBusData = async () => {
    await connectDB();

    try {
        // 1. Find a bus
        const bus = await Bus.findOne();
        if (!bus) {
            console.log('No buses found.');
            return;
        }
        console.log(`Checking Bus: ${bus.busNumber} (ID: ${bus._id})`);

        // 2. Mock the controller logic
        const students = await Student.find({ bus: bus._id })
            .populate('parent', 'name email phone')
            .populate('dropOffPoint', 'location coordinates')
            .select('+dropoffLocation +pickupLocation');

        console.log(`Found ${students.length} students assigned to this bus.`);

        if (students.length > 0) {
            students.forEach((s, i) => {
                console.log(`\nStudent ${i + 1}: ${s.name} (Ref: ${s.dropOffPoint?._id})`);

                // Check dropOffPoint reference
                if (s.dropOffPoint) {
                    console.log(' - dropOffPoint (Ref): Found');
                    console.log('   - Coordinates (on Ref):', s.dropOffPoint.coordinates);
                } else {
                    console.log(' - dropOffPoint (Ref): MISSING/NULL');
                }

                // Check dropoffLocation field 
                console.log(' - dropoffLocation (Direct Field):', s.dropoffLocation);
            });
        }

    } catch (error) {
        console.error('Error verifying data:', error);
    } finally {
        mongoose.connection.close();
    }
};

verifyBusData();
