export const initializeDB = `
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100),
    email VARCHAR(255),
    is_admin BOOLEAN DEFAULT FALSE,
    employee_id VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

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
    service_type TEXT DEFAULT 'Ordinary',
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
    bus_number TEXT,
    gps_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DO $$ 
BEGIN
    BEGIN
        ALTER TABLE bus_schedule ADD COLUMN bus_number TEXT;
    EXCEPTION
        WHEN duplicate_column THEN null;
    END;
    BEGIN
        ALTER TABLE bus_schedule ADD COLUMN gps_id TEXT;
    EXCEPTION
        WHEN duplicate_column THEN null;
    END;
END $$;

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

CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    fare_amount DECIMAL(10, 2) NOT NULL,
    qr_signature TEXT NOT NULL,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sos_alerts (
    id SERIAL PRIMARY KEY,
    user_id TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    bus_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TIMESCALEDB: GPS Location History (Phase 2 requirement moved to Phase 1 for scalability)
CREATE TABLE IF NOT EXISTS bus_location_history (
    time TIMESTAMP WITH TIME ZONE NOT NULL,
    bus_id TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    speed DOUBLE PRECISION,
    heading DOUBLE PRECISION,
    grid_key TEXT
);

-- Convert to hypertable (if timescale extension exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'timescaledb') THEN
        IF NOT EXISTS (SELECT 1 FROM _timescaledb_catalog.hypertable WHERE table_name = 'bus_location_history') THEN
            PERFORM create_hypertable('bus_location_history', 'time');
        END IF;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'TimescaleDB hypertable setup skipped: %', SQLERRM;
END $$;

-- Create index for faster lookups by bus and time
CREATE INDEX IF NOT EXISTS idx_bus_time ON bus_location_history (bus_id, time DESC);

-- Speed up schedule searches
CREATE INDEX IF NOT EXISTS idx_schedule_source ON bus_schedule (source);
CREATE INDEX IF NOT EXISTS idx_schedule_destination ON bus_schedule (destination);
`;
