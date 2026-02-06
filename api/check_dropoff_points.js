
const mongoose = require('mongoose');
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

const checkPoints = async () => {
    await connectDB();
    try {
        console.log('\n--- Checking DropOffPoints ---');
        const points = await DropOffPoint.find();
        console.log(`Found ${points.length} DropOffPoints.`);

        points.forEach((p, i) => {
            console.log(`\nPoint ${i + 1}:`);
            console.log(`  ID: ${p._id}`);
            console.log(`  Location: ${p.location}`);
            console.log(`  Coordinates:`, p.coordinates);

            // Check if coordinates conform to { lat, lng }
            if (p.coordinates && typeof p.coordinates.lat === 'number' && typeof p.coordinates.lng === 'number') {
                console.log('  -> Status: VALID');
            } else {
                console.log('  -> Status: INVALID/EMPTY');
            }
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.connection.close();
    }
};

checkPoints();
