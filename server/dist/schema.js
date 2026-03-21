"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDB = void 0;
exports.initializeDB = `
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routes (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    waypoints TEXT -- JSON array of stops
);

CREATE TABLE IF NOT EXISTS bus_schedule (
    id SERIAL PRIMARY KEY,
    sr_no TEXT,
    depot_name TEXT,
    source TEXT,
    destination TEXT,
    via TEXT,
    departure_time TEXT,
    service_type TEXT,
    operator TEXT,
    service_days TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    replies JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS complaints (
    id SERIAL PRIMARY KEY,
    user_id TEXT, -- Phone or Name
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    bus_no TEXT,
    ticket_no TEXT,
    status TEXT DEFAULT 'Pending',
    media JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;
