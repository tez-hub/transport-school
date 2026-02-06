const Bus = require('../../models/transport/Bus');
const Student = require('../../models/Student');
const DropOffPoint = require('../../models/transport/DropOffPoint');
const { checkProximityToDropOffPoints } = require('../../utils/googleMapsService');

/**
 * Background service to monitor bus proximity to drop-off points
 * This runs periodically to check if buses are approaching drop-off points
 * and can trigger alerts even if the driver app doesn't send location updates
 */
class ProximityMonitor {
    constructor(io) {
        this.io = io;
        this.checkInterval = 60000; // Check every 60 seconds (1 minute)
        this.isRunning = false;
        this.intervalId = null;
    }

    /**
     * Start the proximity monitoring service
     */
    start() {
        if (this.isRunning) {
            console.log('Proximity monitor is already running');
            return;
        }

        this.isRunning = true;
        console.log('Starting proximity monitor service...');

        // Run immediately on start
        this.checkAllBuses();

        // Then run periodically
        this.intervalId = setInterval(() => {
            this.checkAllBuses();
        }, this.checkInterval);
    }

    /**
     * Stop the proximity monitoring service
     */
    stop() {
        if (!this.isRunning) {
            return;
        }

        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        console.log('Proximity monitor service stopped');
    }

    /**
     * Check all active buses for proximity to drop-off points
     */
    async checkAllBuses() {
        try {
            // Get all buses with current location set
            const buses = await Bus.find({
                currentLocation: { $ne: null }
            }).populate('assignedStudents');

            if (buses.length === 0) {
                return;
            }

            console.log(`Checking proximity for ${buses.length} bus(es)...`);

            for (const bus of buses) {
                await this.checkBusProximity(bus);
            }
        } catch (error) {
            console.error('Error in proximity monitor:', error);
        }
    }

    /**
     * Check proximity for a single bus
     */
    async checkBusProximity(bus) {
        try {
            if (!bus.currentLocation) {
                return;
            }

            // Get all drop-off points for students assigned to this bus
            const students = await Student.find({ bus: bus._id }).populate('dropOffPoint');

            const dropOffPoints = students
                .filter(s => s.dropOffPoint && s.dropoffLocation)
                .map(s => ({
                    _id: s.dropOffPoint._id,
                    location: s.dropOffPoint.location,
                    coordinates: s.dropoffLocation,
                    studentId: s._id,
                    studentName: s.name,
                    parentId: s.parent
                }));

            if (dropOffPoints.length === 0) {
                return;
            }

            // Check proximity
            const nearbyPoints = await checkProximityToDropOffPoints(
                bus.currentLocation,
                dropOffPoints
            );

            if (nearbyPoints.length > 0) {
                // Emit proximity alert to driver
                this.io.to(bus._id.toString()).emit('proximityAlert', {
                    busId: bus._id,
                    busNumber: bus.busNumber,
                    message: 'Bus is approaching drop-off points',
                    nearbyPoints: nearbyPoints,
                    timestamp: new Date()
                });

                // Emit individual alerts to parents
                nearbyPoints.forEach(point => {
                    const studentInfo = dropOffPoints.find(
                        p => p._id.toString() === point.dropOffPointId
                    );

                    if (studentInfo && studentInfo.parentId) {
                        this.io.to(`parent_${studentInfo.parentId}`).emit('busApproaching', {
                            studentId: studentInfo.studentId,
                            studentName: studentInfo.studentName,
                            dropOffPoint: point.dropOffPointLocation,
                            eta: point.eta,
                            etaText: point.etaText,
                            distance: point.distance,
                            distanceText: point.distanceText,
                            busNumber: bus.busNumber,
                            message: `Bus ${bus.busNumber} is approximately ${point.etaText} away from ${point.dropOffPointLocation}`,
                            timestamp: new Date()
                        });
                    }
                });

                console.log(
                    `Alert: Bus ${bus.busNumber} (${bus._id}) is near ${nearbyPoints.length} drop-off point(s)`
                );
            }
        } catch (error) {
            console.error(`Error checking proximity for bus ${bus._id}:`, error);
        }
    }

    /**
     * Manually trigger a proximity check for a specific bus
     */
    async checkBus(busId) {
        try {
            const bus = await Bus.findById(busId).populate('assignedStudents');
            if (bus) {
                await this.checkBusProximity(bus);
            }
        } catch (error) {
            console.error(`Error manually checking bus ${busId}:`, error);
        }
    }
}

module.exports = ProximityMonitor;


