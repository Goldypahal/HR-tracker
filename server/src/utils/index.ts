// 1. Grid Resolution (e.g., 0.1 degree ~ 11km)
const GRID_SIZE = 0.1;

export const getGridKey = (lat: number, lng: number): string => {
    const gridLat = Math.floor(lat / GRID_SIZE);
    const gridLng = Math.floor(lng / GRID_SIZE);
    return `${gridLat},${gridLng}`;
};
