const { Client } = require('@googlemaps/google-maps-services-js');
const client = new Client({});

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

if (!GOOGLE_MAPS_API_KEY) {
    console.warn('WARNING: GOOGLE_MAPS_API_KEY is not set in environment variables. Google Maps features will use fallback/mock data.');
}

/**
 * Calculate distance (in meters) between two coordinates using Haversine formula
 */
function getHaversineDistance(origin, destination) {
    const R = 6371e3; // metres
    const φ1 = origin.lat * Math.PI / 180;
    const φ2 = destination.lat * Math.PI / 180;
    const Δφ = (destination.lat - origin.lat) * Math.PI / 180;
    const Δλ = (destination.lng - origin.lng) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

/**
 * Calculate distance and duration between two points using Google Maps Distance Matrix API
 * Fallback to Haversine if no key is present.
 * @param {Object} origin - { lat, lng }
 * @param {Object} destination - { lat, lng }
 * @returns {Promise<Object>} - { distance: { value: number, text: string }, duration: { value: number, text: string } }
 */
async function getDistanceAndDuration(origin, destination) {
    if (!GOOGLE_MAPS_API_KEY) {
        // Fallback: Use Haversine distance and assume 40km/h average speed
        const distanceMeters = getHaversineDistance(origin, destination);
        const speedMps = 40 * 1000 / 3600; // ~11.11 m/s
        const durationSeconds = Math.round(distanceMeters / speedMps);

        return {
            distance: {
                value: Math.round(distanceMeters),
                text: `${(distanceMeters / 1000).toFixed(1)} km`
            },
            duration: {
                value: durationSeconds,
                text: `${Math.round(durationSeconds / 60)} mins`
            },
            status: 'OK'
        };
    }

    try {
        const response = await client.distancematrix({
            params: {
                origins: [{ lat: origin.lat, lng: origin.lng }],
                destinations: [{ lat: destination.lat, lng: destination.lng }],
                key: GOOGLE_MAPS_API_KEY,
                mode: 'driving',
                units: 'metric'
            }
        });

        if (response.data.status === 'OK' && response.data.rows[0].elements[0].status === 'OK') {
            const element = response.data.rows[0].elements[0];
            return {
                distance: element.distance,
                duration: element.duration,
                status: 'OK'
            };
        } else {
            throw new Error('Unable to calculate distance');
        }
    } catch (error) {
        console.error('Error calculating distance:', error);
        throw error;
    }
}

/**
 * Get optimized route between multiple points
 * Fallback returns original order if no key is present.
 * @param {Array} waypoints - Array of { lat, lng } objects
 * @returns {Promise<Object>} - Route information with optimized order
 */
async function getOptimizedRoute(waypoints) {
    if (!GOOGLE_MAPS_API_KEY) {
        // Fallback: Return original order and rough estimates
        const totalDistance = waypoints.reduce((acc, wp, i) => {
            if (i === 0) return 0;
            return acc + getHaversineDistance(waypoints[i - 1], wp);
        }, 0);

        const speedMps = 40 * 1000 / 3600;
        const totalDuration = Math.round(totalDistance / speedMps);

        return {
            route: [], // No polyline available without API
            distance: Math.round(totalDistance),
            duration: totalDuration,
            waypointOrder: waypoints.map((_, i) => i), // Original order
            bounds: {},
            status: 'OK'
        };
    }

    try {
        if (waypoints.length < 2) {
            throw new Error('At least 2 waypoints are required');
        }

        const origin = waypoints[0];
        const destination = waypoints[waypoints.length - 1];
        const intermediateWaypoints = waypoints.slice(1, -1);

        const response = await client.directions({
            params: {
                origin: `${origin.lat},${origin.lng}`,
                destination: `${destination.lat},${destination.lng}`,
                waypoints: intermediateWaypoints.map(wp => `${wp.lat},${wp.lng}`),
                optimize: true, // Optimize the route
                key: GOOGLE_MAPS_API_KEY,
                mode: 'driving'
            }
        });

        if (response.data.status === 'OK' && response.data.routes.length > 0) {
            const route = response.data.routes[0];
            const leg = route.legs[0];

            return {
                route: route.overview_polyline.points,
                distance: route.legs.reduce((sum, leg) => sum + leg.distance.value, 0),
                duration: route.legs.reduce((sum, leg) => sum + leg.duration.value, 0),
                waypointOrder: route.waypoint_order || [],
                bounds: route.bounds,
                status: 'OK'
            };
        } else {
            throw new Error('Unable to get route');
        }
    } catch (error) {
        console.error('Error getting route:', error);
        throw error;
    }
}

/**
 * Get ETA (Estimated Time of Arrival) for a bus to reach a destination
 * @param {Object} busLocation - { lat, lng }
 * @param {Object} destination - { lat, lng }
 * @returns {Promise<Object>} - { eta: number (seconds), etaText: string, distance: number, distanceText: string }
 */
async function getETA(busLocation, destination) {
    try {
        const result = await getDistanceAndDuration(busLocation, destination);

        return {
            eta: result.duration.value, // in seconds
            etaText: result.duration.text,
            distance: result.distance.value, // in meters
            distanceText: result.distance.text,
            isNearby: result.duration.value <= 300 // 5 minutes = 300 seconds
        };
    } catch (error) {
        console.error('Error getting ETA:', error);
        throw error;
    }
}

/**
 * Geocode an address to get coordinates
 * Fallback returns dummy coordinates if no key is present.
 * @param {String} address - Address string
 * @returns {Promise<Object>} - { lat, lng, formattedAddress }
 */
async function geocodeAddress(address) {
    if (!GOOGLE_MAPS_API_KEY) {
        console.warn('Geocoding requested without API Key based on address:', address);
        // Fallback: return a default location (e.g. city center) or throw strictly if needed.
        // For dev purposes, returning 0,0 or similar might be safer than crashing.
        return {
            lat: -1.2921, // Nairobi approx
            lng: 36.8219,
            formattedAddress: "Mock Address (No API Key)",
            placeId: "mock_place_id"
        };
    }

    try {
        const response = await client.geocode({
            params: {
                address: address,
                key: GOOGLE_MAPS_API_KEY
            }
        });

        if (response.data.status === 'OK' && response.data.results.length > 0) {
            const result = response.data.results[0];
            return {
                lat: result.geometry.location.lat,
                lng: result.geometry.location.lng,
                formattedAddress: result.formatted_address,
                placeId: result.place_id
            };
        } else {
            throw new Error('Unable to geocode address');
        }
    } catch (error) {
        console.error('Error geocoding address:', error);
        throw error;
    }
}

/**
 * Reverse geocode coordinates to get address
 * Fallback returns string if no key is present.
 * @param {Object} location - { lat, lng }
 * @returns {Promise<String>} - Formatted address
 */
async function reverseGeocode(location) {
    if (!GOOGLE_MAPS_API_KEY) {
        return `Mock Address at ${location.lat}, ${location.lng}`;
    }

    try {
        const response = await client.reverseGeocode({
            params: {
                latlng: { lat: location.lat, lng: location.lng },
                key: GOOGLE_MAPS_API_KEY
            }
        });

        if (response.data.status === 'OK' && response.data.results.length > 0) {
            return response.data.results[0].formatted_address;
        } else {
            throw new Error('Unable to reverse geocode');
        }
    } catch (error) {
        console.error('Error reverse geocoding:', error);
        throw error;
    }
}

/**
 * Check if bus is within proximity threshold (5 minutes) of any drop-off points
 * @param {Object} busLocation - { lat, lng }
 * @param {Array} dropOffPoints - Array of { _id, coordinates: { lat, lng } }
 * @returns {Promise<Array>} - Array of nearby drop-off points with ETA
 */
async function checkProximityToDropOffPoints(busLocation, dropOffPoints) {
    try {
        const proximityChecks = await Promise.all(
            dropOffPoints.map(async (point) => {
                try {
                    const eta = await getETA(busLocation, point.coordinates);
                    return {
                        dropOffPointId: point._id,
                        dropOffPointLocation: point.location,
                        coordinates: point.coordinates,
                        eta: eta.eta,
                        etaText: eta.etaText,
                        distance: eta.distance,
                        distanceText: eta.distanceText,
                        isNearby: eta.isNearby
                    };
                } catch (error) {
                    console.error(`Error checking proximity for point ${point._id}:`, error);
                    return null;
                }
            })
        );

        // Filter out null results and return only nearby points
        return proximityChecks.filter(check => check !== null && check.isNearby);
    } catch (error) {
        console.error('Error checking proximity:', error);
        throw error;
    }
}

module.exports = {
    getDistanceAndDuration,
    getOptimizedRoute,
    getETA,
    geocodeAddress,
    reverseGeocode,
    checkProximityToDropOffPoints
};

