const Bus = require('../models/transport/Bus');
const Student = require('../models/Student');
const { checkProximityToDropOffPoints } = require('../utils/googleMapsService');

const handleTransportSockets = (io, socket) => {
    // Driver emits a location update
    socket.on('updateLocation', async (data) => {
        const { busId, location } = data;

        try {
            // Update bus location in database
            await Bus.findByIdAndUpdate(busId, { currentLocation: location });

            // Emit the updated location to parents subscribed to this bus
            io.to(busId).emit('locationUpdate', { busId, location });
            console.log(`Location update for bus ${busId}:`, location);

            // Check proximity to drop-off points
            const students = await Student.find({ bus: busId }).populate('dropOffPoint');
            const dropOffPoints = students
                .filter(s => s.dropOffPoint && s.dropoffLocation)
                .map(s => ({
                    _id: s.dropOffPoint._id,
                    location: s.dropOffPoint.location,
                    coordinates: s.dropoffLocation, // Use student's dropoffLocation
                    studentId: s._id,
                    studentName: s.name,
                    parentId: s.parent
                }));

            if (dropOffPoints.length > 0) {
                const nearbyPoints = await checkProximityToDropOffPoints(location, dropOffPoints);

                if (nearbyPoints.length > 0) {
                    // Emit proximity alert to driver
                    io.to(busId).emit('proximityAlert', {
                        busId,
                        message: 'Bus is approaching drop-off points',
                        nearbyPoints: nearbyPoints
                    });

                    // Emit individual alerts to parents of students at nearby drop-off points
                    nearbyPoints.forEach(point => {
                        const studentInfo = dropOffPoints.find(p => p._id.toString() === point.dropOffPointId);
                        if (studentInfo && studentInfo.parentId) {
                            // Emit to parent's room (assuming parents join a room with their user ID)
                            io.to(`parent_${studentInfo.parentId}`).emit('busApproaching', {
                                studentId: studentInfo.studentId,
                                studentName: studentInfo.studentName,
                                dropOffPoint: point.dropOffPointLocation,
                                eta: point.eta,
                                etaText: point.etaText,
                                distance: point.distance,
                                distanceText: point.distanceText,
                                message: `Bus is approximately ${point.etaText} away from ${point.dropOffPointLocation}`
                            });
                        }
                    });

                    console.log(`Proximity alert: Bus ${busId} is near ${nearbyPoints.length} drop-off point(s)`);
                }
            }
        } catch (error) {
            console.error('Error handling location update:', error);
            socket.emit('error', { message: 'Error processing location update' });
        }
    });

    // Driver joins a room for their assigned bus
    socket.on('joinBusRoom', (busId) => {
        socket.join(busId);
        console.log(`Driver/Parent joined room for bus ${busId}`);
    });

    // Parent joins a room to receive notifications for their child
    socket.on('joinParentRoom', (parentId) => {
        socket.join(`parent_${parentId}`);
        console.log(`Parent ${parentId} joined notification room`);
    });

    // Student joins a room to receive notifications
    socket.on('joinStudentRoom', (studentId) => {
        socket.join(`student_${studentId}`);
        console.log(`Student ${studentId} joined notification room`);
    });

    // Driver emits an emergency alert
    socket.on('busAlert', (data) => {
        const { busId, status, alertMessage } = data;
        // Broadcast to everyone in the bus room (parents search for bus location in this room)
        io.to(busId).emit('busAlert', { busId, status, alertMessage });
        console.log(`Emergency alert for bus ${busId}: [${status}] ${alertMessage}`);
    });
};

module.exports = handleTransportSockets;
