export const initializeDB = `
CREATE TABLE IF NOT EXISTS buses (
    id TEXT PRIMARY KEY,
    busNo TEXT NOT NULL,
    gpsId TEXT UNIQUE NOT NULL,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    via TEXT,
    departureTime TEXT NOT NULL,
    depot TEXT,
    status TEXT DEFAULT 'Stopped',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routes (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    waypoints TEXT -- JSON array of stops
);
`;
