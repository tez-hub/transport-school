const DropOffPoint = require('../../models/transport/DropOffPoint');
const Bus = require('../../models/transport/Bus');
const Student = require('../../models/Student');
const { geocodeAddress, getOptimizedRoute, getETA, checkProximityToDropOffPoints } = require('../utils/googleMapsService');

exports.createDropOffPoint = async (req, res) => {
    const { location, busFee, coordinates, address } = req.body;

    try {
        let coords = coordinates;
        let addr = address || location;

        // If coordinates not provided, geocode the address
        if (!coords && location) {
            const geocodeResult = await geocodeAddress(location);
            coords = { lat: geocodeResult.lat, lng: geocodeResult.lng };
            addr = geocodeResult.formattedAddress;
        }

        if (!coords) {
            return res.status(400).json({ error: 'Location or coordinates are required' });
        }

        const dropOffPoint = new DropOffPoint({
            location,
            busFee,
            coordinates: coords,
            address: addr
        });
        await dropOffPoint.save();
        res.status(201).json(dropOffPoint);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};


exports.getDropOffPoints = async (req, res) => {
    try {
        const dropOffPoints = await DropOffPoint.find();
        res.status(200).json(dropOffPoints);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getDropOffById = async (req, res) => {
    const { id } = req.params;

    try {
        // Find the drop-off location by ID
        const dropOff = await DropOffPoint.findById(id);

        // If not found, return 404
        if (!dropOff) {
            return res.status(404).json({ message: 'Drop-off location not found' });
        }

        // Return the drop-off location
        res.status(200).json(dropOff);
    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: 'Error retrieving drop-off location', error: error.message });
    }
};


exports.updateDropOffPoints = async (req, res) => {
    const { id } = req.params;
    const { location, busFee, coordinates, address } = req.body;

    try {
        const updateData = { location, busFee };

        // Handle coordinates update
        if (coordinates) {
            updateData.coordinates = coordinates;
        } else if (location) {
            // If location changed but no coordinates, geocode it
            const geocodeResult = await geocodeAddress(location);
            updateData.coordinates = { lat: geocodeResult.lat, lng: geocodeResult.lng };
            updateData.address = geocodeResult.formattedAddress;
        }

        if (address) {
            updateData.address = address;
        }

        const updatedDropOffPoint = await DropOffPoint.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedDropOffPoint) {
            return res.status(404).json({ message: "Drop-off point not found." });
        }

        res.status(200).json({ message: "Drop-off point updated successfully.", updatedDropOffPoint });
    } catch (error) {
        res.status(400).json({ message: "Failed to update drop-off point.", error: error.message });
    }
}

exports.deleteDropOffPoints = async (req, res) => {

    const { id } = req.params;

    try {
        const deletedDropOffPoint = await DropOffPoint.findByIdAndDelete(id);

        if (!deletedDropOffPoint) {
            return res.status(404).json({ message: "Drop-off point not found." });
        }

        res.status(200).json({ message: "Drop-off point deleted successfully." });

    } catch (error) {
        res.status(400).json({ message: "Failed to delete drop-off point.", error: error.message });
    }
}

/**
 * Get optimized route for a bus with all its assigned students' drop-off points
 */
exports.getBusRoute = async (req, res) => {
    const { busId } = req.params;

    try {
        const bus = await Bus.findById(busId).populate('assignedStudents');

        if (!bus) {
            return res.status(404).json({ message: 'Bus not found' });
        }

        if (!bus.currentLocation) {
            return res.status(400).json({ message: 'Bus current location is not set' });
        }

        // Get all drop-off points for assigned students
        const studentIds = bus.assignedStudents.map(s => s._id);
        const students = await Student.find({ _id: { $in: studentIds } }).populate('dropOffPoint');

        const waypoints = [];
        const dropOffMap = new Map();

        // Add bus current location as origin
        waypoints.push(bus.currentLocation);

        // Add all drop-off points
        students.forEach(student => {
            if (student.dropoffLocation) {
                waypoints.push(student.dropoffLocation);
                dropOffMap.set(`${student.dropoffLocation.lat},${student.dropoffLocation.lng}`, {
                    studentId: student._id,
                    studentName: student.name,
                    dropOffPoint: student.dropOffPoint
                });
            }
        });

        if (waypoints.length < 2) {
            return res.status(400).json({ message: 'Not enough waypoints to create a route' });
        }

        // Get optimized route
        const routeData = await getOptimizedRoute(waypoints);

        // Map waypoint order to student information
        const routeWithStudents = {
            ...routeData,
            waypoints: routeData.waypointOrder.map((index) => {
                const waypoint = waypoints[index + 1]; // +1 because first is origin
                const key = `${waypoint.lat},${waypoint.lng}`;
                return {
                    coordinates: waypoint,
                    ...dropOffMap.get(key)
                };
            })
        };

        res.status(200).json(routeWithStudents);
    } catch (error) {
        res.status(500).json({ message: 'Error getting bus route', error: error.message });
    }
}

/**
 * Get ETA for bus to reach a specific drop-off point
 */
exports.getETA = async (req, res) => {
    const { busId, dropOffPointId } = req.params;

    try {
        const bus = await Bus.findById(busId);
        const dropOffPoint = await DropOffPoint.findById(dropOffPointId);

        if (!bus) {
            return res.status(404).json({ message: 'Bus not found' });
        }

        if (!dropOffPoint) {
            return res.status(404).json({ message: 'Drop-off point not found' });
        }

        if (!bus.currentLocation) {
            return res.status(400).json({ message: 'Bus current location is not set' });
        }

        const eta = await getETA(bus.currentLocation, dropOffPoint.coordinates);

        res.status(200).json({
            busId,
            dropOffPointId,
            dropOffPointLocation: dropOffPoint.location,
            ...eta
        });
    } catch (error) {
        res.status(500).json({ message: 'Error getting ETA', error: error.message });
    }
}

/**
 * Check proximity of bus to all drop-off points and return nearby ones
 */
exports.checkProximity = async (req, res) => {
    const { busId } = req.params;

    try {
        const bus = await Bus.findById(busId);

        if (!bus) {
            return res.status(404).json({ message: 'Bus not found' });
        }

        if (!bus.currentLocation) {
            return res.status(400).json({ message: 'Bus current location is not set' });
        }

        // Get all drop-off points
        const dropOffPoints = await DropOffPoint.find();

        // Check proximity
        const nearbyPoints = await checkProximityToDropOffPoints(bus.currentLocation, dropOffPoints);

        res.status(200).json({
            busId,
            busLocation: bus.currentLocation,
            nearbyDropOffPoints: nearbyPoints,
            count: nearbyPoints.length
        });
    } catch (error) {
        res.status(500).json({ message: 'Error checking proximity', error: error.message });
    }
}

/**
 * Update bus location and check proximity to drop-off points
 * This endpoint should be called periodically by the driver app
 */
exports.updateBusLocation = async (req, res) => {
    const { busId } = req.params;
    const { location } = req.body; // { lat, lng }

    try {
        if (!location || !location.lat || !location.lng) {
            return res.status(400).json({ message: 'Valid location with lat and lng is required' });
        }

        const bus = await Bus.findByIdAndUpdate(
            busId,
            { currentLocation: location },
            { new: true }
        );

        if (!bus) {
            return res.status(404).json({ message: 'Bus not found' });
        }

        // Get all drop-off points for students assigned to this bus
        const students = await Student.find({ bus: busId }).populate('dropOffPoint');
        const dropOffPoints = students
            .filter(s => s.dropOffPoint)
            .map(s => ({
                _id: s.dropOffPoint._id,
                location: s.dropOffPoint.location,
                coordinates: s.dropOffPoint.coordinates,
                studentId: s._id,
                studentName: s.name
            }));

        // Check proximity
        const nearbyPoints = await checkProximityToDropOffPoints(location, dropOffPoints);

        res.status(200).json({
            message: 'Bus location updated successfully',
            bus: {
                id: bus._id,
                busNumber: bus.busNumber,
                currentLocation: bus.currentLocation
            },
            nearbyDropOffPoints: nearbyPoints,
            alert: nearbyPoints.length > 0 ? 'Bus is approaching drop-off points' : null
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating bus location', error: error.message });
    }
}

