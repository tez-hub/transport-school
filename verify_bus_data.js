
const mongoose = require('mongoose');
const Student = require('./api/models/Student');
const Bus = require('./api/models/Bus');
const User = require('./api/models/User'); // For populating parent
const DropOffPoint = require('./api/models/DropOffPoint'); // For populating dropOffPoint
require('dotenv').config({ path: './api/.env' });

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
        console.log('Running query similar to controller...');
        const students = await Student.find({ bus: bus._id })
            .populate('parent', 'name email phone')
            .populate('dropOffPoint', 'location coordinates') // Populate dropOffPoint
            .select('+dropoffLocation +pickupLocation'); // Explicitly include dropoffLocation

        console.log(`Found ${students.length} students assigned to this bus.`);

        if (students.length > 0) {
            students.forEach((s, i) => {
                console.log(`\nStudent ${i + 1}: ${s.name}`);
                console.log(' - busEnrolled:', s.busEnrolled);

                // Check dropOffPoint reference
                if (s.dropOffPoint) {
                    console.log(' - dropOffPoint (Ref): Found');
                    console.log('   - ID:', s.dropOffPoint._id);
                    console.log('   - Location Name:', s.dropOffPoint.location);
                    console.log('   - Coordinates (on Ref):', s.dropOffPoint.coordinates);
                } else {
                    console.log(' - dropOffPoint (Ref): MISSING/NULL');
                }

                // Check dropoffLocation field (the one we fixed)
                console.log(' - dropoffLocation (Direct Field):', s.dropoffLocation);

                if (s.dropoffLocation) {
                    console.log('   - Lat type:', typeof s.dropoffLocation.lat);
                    console.log('   - Lng type:', typeof s.dropoffLocation.lng);
                }
            });
        } else {
            console.log('No students found on this bus. Try assigning students to this bus first.');
        }

    } catch (error) {
        console.error('Error verifying data:', error);
    } finally {
        mongoose.connection.close();
    }
};

verifyBusData();
