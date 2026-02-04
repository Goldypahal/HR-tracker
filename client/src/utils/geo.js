/**
 * Calculate distance between two points in KM
 */
export const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const deg2rad = (deg) => deg * (Math.PI / 180);

/**
 * Calculate ETA in minutes based on distance
 * @param {number} distance - Distance in KM
 * @param {number} speed - Avg speed in km/h (default 40)
 * @param {number} trafficFactor - Multiplier for traffic/stops (default 1.25)
 */
export const calculateETA = (distance, speed = 40, trafficFactor = 1.25) => {
    if (distance <= 0) return 0;
    const timeHours = distance / speed;
    const timeMinutes = timeHours * 60 * trafficFactor;
    return Math.round(timeMinutes);
};
