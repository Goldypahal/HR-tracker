// 1. Grid Resolution (e.g., 0.1 degree ~ 11km)
const GRID_SIZE = 0.1;

export const getGridKey = (lat: number, lng: number): string => {
    const gridLat = Math.floor(lat / GRID_SIZE);
    const gridLng = Math.floor(lng / GRID_SIZE);
    return `${gridLat},${gridLng}`;
};

export const getVisibleGridKeys = (
    bounds: { north: number, south: number, east: number, west: number }
): string[] => {
    const keys: string[] = [];
    const startLat = Math.floor(bounds.south / GRID_SIZE);
    const endLat = Math.floor(bounds.north / GRID_SIZE);
    const startLng = Math.floor(bounds.west / GRID_SIZE);
    const endLng = Math.floor(bounds.east / GRID_SIZE);

    for (let lat = startLat; lat <= endLat; lat++) {
        for (let lng = startLng; lng <= endLng; lng++) {
            keys.push(`${lat},${lng}`);
        }
    }
    return keys;
};
