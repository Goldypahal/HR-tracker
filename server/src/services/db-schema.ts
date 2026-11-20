export const initializeDB = `
-- EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100),
    email VARCHAR(255),
    role VARCHAR(30) NOT NULL DEFAULT 'passenger', -- 'passenger', 'depot_staff', 'depot_admin', 'state_admin'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migrations for existing user table columns
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE users ADD COLUMN role VARCHAR(30) NOT NULL DEFAULT 'passenger';
    EXCEPTION
        WHEN duplicate_column THEN null;
    END;
    BEGIN
        ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
    EXCEPTION
        WHEN duplicate_column THEN null;
    END;
END $$;

-- SERVER-SIDE STAFF & OFFICIALS TABLE (Prevents client self-granting)
CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'depot_staff', -- 'depot_staff', 'depot_admin', 'state_admin'
    depot_id VARCHAR(50),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AUDITED ADMIN ACTIONS LOG (Phase 0 requirement for CERT-In audit readiness)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id SERIAL PRIMARY KEY,
    user_id UUID,
    actor_phone VARCHAR(20),
    actor_role VARCHAR(30),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    details JSONB DEFAULT '{}',
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_user ON admin_audit_logs (user_id);

-- BUSES TABLE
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

-- ROUTES TABLE
CREATE TABLE IF NOT EXISTS routes (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    waypoints TEXT, -- JSON array of stops
    distance_km DOUBLE PRECISION,
    estimated_duration_min INTEGER
);

-- BUS SCHEDULE TABLE (Master Timetable)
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

-- FAQS TABLE
CREATE TABLE IF NOT EXISTS faqs (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    replies JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- COMPLAINTS TABLE
CREATE TABLE IF NOT EXISTS complaints (
    id SERIAL PRIMARY KEY,
    user_id TEXT, -- User UUID or Phone
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    bus_no TEXT,
    ticket_no TEXT,
    status TEXT DEFAULT 'Pending', -- 'Pending', 'In Progress', 'Resolved', 'Rejected'
    assigned_to UUID,
    resolution_notes TEXT,
    media JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TICKETS TABLE
CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    source TEXT NOT NULL,
    destination TEXT NOT NULL,
    fare_amount DECIMAL(10, 2) NOT NULL,
    qr_signature TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- 'ACTIVE', 'USED', 'EXPIRED'
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SOS ALERTS TABLE (Connected with Dial 112 protocol)
CREATE TABLE IF NOT EXISTS sos_alerts (
    id SERIAL PRIMARY KEY,
    user_id TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    bus_id TEXT,
    emergency_contact VARCHAR(20),
    status VARCHAR(30) DEFAULT 'TRIGGERED', -- 'TRIGGERED', 'DISPATCHED', 'RESOLVED'
    dial112_incident_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info', -- 'info', 'alert', 'delay', 'sos'
    target_role VARCHAR(50) DEFAULT 'all',
    route_id VARCHAR(50),
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RECENT SEARCHED ROUTES TABLE
CREATE TABLE IF NOT EXISTS recent_routes (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    from_city VARCHAR(100) NOT NULL,
    to_city VARCHAR(100) NOT NULL,
    searched_at TIMESTAMPTZ DEFAULT NOW()
);

-- REAL-TIME BUS STATE (Computed state for live tracking & ETA)
CREATE TABLE IF NOT EXISTS bus_live_state (
    bus_id TEXT PRIMARY KEY,
    route_id TEXT,
    bus_number TEXT,
    state VARCHAR(30) NOT NULL DEFAULT 'ON_ROUTE', -- 'ON_ROUTE', 'DELAYED', 'STOPPED', 'OFF_ROUTE', 'OFFLINE'
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    speed DOUBLE PRECISION DEFAULT 0,
    heading DOUBLE PRECISION DEFAULT 0,
    eta_minutes INTEGER,
    next_stop TEXT,
    delay_minutes INTEGER DEFAULT 0,
    last_ping TIMESTAMPTZ DEFAULT NOW()
);

-- TIMESCALEDB: GPS Location History
CREATE TABLE IF NOT EXISTS bus_location_history (
    time TIMESTAMP WITH TIME ZONE NOT NULL,
    bus_id TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    speed DOUBLE PRECISION,
    heading DOUBLE PRECISION,
    grid_key TEXT
);

-- Convert to hypertable if TimescaleDB extension is active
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

-- INDEXES FOR FAST COMMUTE-HOUR QUERIES
CREATE INDEX IF NOT EXISTS idx_bus_time ON bus_location_history (bus_id, time DESC);
CREATE INDEX IF NOT EXISTS idx_schedule_source ON bus_schedule (source);
CREATE INDEX IF NOT EXISTS idx_schedule_destination ON bus_schedule (destination);
CREATE INDEX IF NOT EXISTS idx_schedule_depot ON bus_schedule (depot_name);
CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets (user_id, purchase_date DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_user ON complaints (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recent_routes_user ON recent_routes (user_id, searched_at DESC);
`;
