
-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. STOPS (Static)
-- Normalized: Stores unique stop locations.
CREATE TABLE IF NOT EXISTS stops (
    stop_id SERIAL PRIMARY KEY,
    stop_name VARCHAR(255) NOT NULL,
    location GEOMETRY(POINT, 4326), -- PostGIS Point (Lon, Lat)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_stop_name UNIQUE(stop_name)
);

-- 2. ROUTES (Static)
-- Normalized: Defines a path between two major stops.
CREATE TABLE IF NOT EXISTS routes (
    route_id SERIAL PRIMARY KEY,
    route_name VARCHAR(255), -- Generated: "Origin - Destination"
    origin_stop_id INT REFERENCES stops(stop_id) ON DELETE CASCADE,
    dest_stop_id INT REFERENCES stops(stop_id) ON DELETE CASCADE,
    via_description TEXT,
    distance_km FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TRIPS (Dynamic/Schedule)
-- Normalized: A specific scheduled instance of a route.
CREATE TABLE IF NOT EXISTS trips (
    trip_id SERIAL PRIMARY KEY,
    route_id INT REFERENCES routes(route_id) ON DELETE CASCADE,
    bus_type VARCHAR(50), -- e.g., "Volvo", "Ordinary"
    service_type VARCHAR(50), -- e.g., "Express", "Local"
    operating_days VARCHAR(100), -- e.g., "Daily", "Mon-Fri"
    direction_id INT DEFAULT 0, -- 0: Outbound, 1: Inbound
    trip_departure_time TIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. STOP_TIMES (Dynamic/Schedule)
-- Normalized: Times for each stop in a trip.
CREATE TABLE IF NOT EXISTS stop_times (
    stop_time_id SERIAL PRIMARY KEY,
    trip_id INT REFERENCES trips(trip_id) ON DELETE CASCADE,
    stop_id INT REFERENCES stops(stop_id) ON DELETE CASCADE,
    arrival_time TIME,
    departure_time TIME,
    stop_sequence INT NOT NULL,
    pickup_type INT DEFAULT 0, -- 0: Regular, 1: None
    drop_off_type INT DEFAULT 0
);

-- 5. STAGING TABLE (For Batch Import)
-- Raw data landing zone before processing.
CREATE TABLE IF NOT EXISTS staging_bus_data (
    staging_id SERIAL PRIMARY KEY,
    depot_name VARCHAR(255),
    from_stop VARCHAR(255),
    to_stop VARCHAR(255),
    via_stop VARCHAR(255),
    departure_time VARCHAR(50),
    arrival_time VARCHAR(50),
    bus_type VARCHAR(100),
    operating_days VARCHAR(100),
    raw_source_file VARCHAR(255),
    imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDEXING (Performance)
CREATE INDEX IF NOT EXISTS idx_stops_name ON stops(stop_name);
CREATE INDEX IF NOT EXISTS idx_stops_location ON stops using GIST(location);
CREATE INDEX IF NOT EXISTS idx_routes_origin_dest ON routes(origin_stop_id, dest_stop_id);
CREATE INDEX IF NOT EXISTS idx_trips_route_id ON trips(route_id);
CREATE INDEX IF NOT EXISTS idx_stop_times_trip_id ON stop_times(trip_id);
CREATE INDEX IF NOT EXISTS idx_stop_times_stop_id ON stop_times(stop_id);
