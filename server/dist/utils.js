"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGridKey = void 0;
// 1. Grid Resolution (e.g., 0.1 degree ~ 11km)
const GRID_SIZE = 0.1;
const getGridKey = (lat, lng) => {
    const gridLat = Math.floor(lat / GRID_SIZE);
    const gridLng = Math.floor(lng / GRID_SIZE);
    return `${gridLat},${gridLng}`;
};
exports.getGridKey = getGridKey;
