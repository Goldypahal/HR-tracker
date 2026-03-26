-- HR Bus Tracker — Database Schema
-- Runs automatically on first container start

-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone         VARCHAR(15) UNIQUE NOT NULL,
  name          VARCHAR(100),
  email         VARCHAR(255),
  is_admin      BOOLEAN DEFAULT FALSE,
  employee_id   VARCHAR(50),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Buses ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS buses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number    VARCHAR(20) UNIQUE NOT NULL,
  route_name    VARCHAR(100),
  from_city     VARCHAR(100),
  to_city       VARCHAR(100),
  is_ac         BOOLEAN DEFAULT FALSE,
  capacity      INTEGER DEFAULT 50,
  status        VARCHAR(20) DEFAULT 'active',
  driver_name   VARCHAR(100),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Bus Schedules ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bus_schedules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id          UUID REFERENCES buses(id) ON DELETE CASCADE,
  from_city       VARCHAR(100) NOT NULL,
  to_city         VARCHAR(100) NOT NULL,
  departure_time  TIME NOT NULL,
  arrival_time    TIME NOT NULL,
  days_of_week    VARCHAR(50) DEFAULT 'Daily',
  fare            INTEGER NOT NULL,
  stops           JSONB DEFAULT '[]',
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── GPS Location History (TimescaleDB hypertable) ─────────────────────────────
CREATE TABLE IF NOT EXISTS bus_location_history (
  time          TIMESTAMPTZ NOT NULL,
  bus_id        UUID NOT NULL,
  bus_number    VARCHAR(20) NOT NULL,
  lat           DOUBLE PRECISION NOT NULL,
  lng           DOUBLE PRECISION NOT NULL,
  speed         DOUBLE PRECISION,
  heading       DOUBLE PRECISION,
  grid_key      VARCHAR(50)
);

-- Convert to hypertable (partitioned by time)
SELECT create_hypertable(
  'bus_location_history',
  'time',
  if_not_exists => TRUE
);

-- Compress chunks older than 7 days
ALTER TABLE bus_location_history
  SET (timescaledb.compress, timescaledb.compress_orderby = 'time DESC');

SELECT add_compression_policy('bus_location_history', INTERVAL '7 days', if_not_exists => TRUE);

-- Retain only 1 year of data
SELECT add_retention_policy('bus_location_history', INTERVAL '1 year', if_not_exists => TRUE);

-- ── Complaints ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS complaints (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  title         VARCHAR(200) NOT NULL,
  description   TEXT NOT NULL,
  bus_number    VARCHAR(20),
  status        VARCHAR(30) DEFAULT 'Pending',
  resolution    TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Notifications ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title         VARCHAR(200) NOT NULL,
  body          TEXT NOT NULL,
  type          VARCHAR(20) DEFAULT 'info',
  created_by    UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── FAQ ───────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS faqs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question      TEXT NOT NULL,
  answer        TEXT NOT NULL,
  created_by    UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Recent Routes ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recent_routes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  from_city     VARCHAR(100) NOT NULL,
  to_city       VARCHAR(100) NOT NULL,
  searched_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_buses_status ON buses(status);
CREATE INDEX IF NOT EXISTS idx_location_bus_id ON bus_location_history(bus_id, time DESC);
CREATE INDEX IF NOT EXISTS idx_location_grid ON bus_location_history(grid_key, time DESC);
CREATE INDEX IF NOT EXISTS idx_schedules_route ON bus_schedules(from_city, to_city);
CREATE INDEX IF NOT EXISTS idx_complaints_user ON complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_recent_routes_user ON recent_routes(user_id, searched_at DESC);

-- ── Seed Data ─────────────────────────────────────────────────────────────────
INSERT INTO buses (bus_number, route_name, from_city, to_city, is_ac, driver_name) VALUES
  ('HR-01-9870', 'Chandigarh - Delhi',  'Chandigarh', 'New Delhi', TRUE,  'Ramesh Kumar'),
  ('HR-02-4521', 'Ambala - Rohtak',     'Ambala',     'Rohtak',    FALSE, 'Suresh Singh'),
  ('HR-03-7843', 'Hisar - Gurugram',    'Hisar',      'Gurugram',  TRUE,  'Vikram Yadav'),
  ('HR-04-3312', 'Karnal - Faridabad',  'Karnal',     'Faridabad', FALSE, 'Mahesh Verma'),
  ('HR-05-6654', 'Panipat - Sonipat',   'Panipat',    'Sonipat',   FALSE, 'Ajay Kumar')
ON CONFLICT (bus_number) DO NOTHING;

INSERT INTO faqs (question, answer) VALUES
  ('How do I track a bus?', 'Open the app and tap the map icon. All active buses are shown as markers.'),
  ('What if my route is not available?', 'The app will show the nearest available route with distance and estimated time.'),
  ('How do I file a complaint?', 'Go to the sidebar and tap Complaints. Tap + to register a new complaint.')
ON CONFLICT DO NOTHING;

INSERT INTO notifications (title, body, type) VALUES
  ('Welcome to HR Bus Tracker', 'Real-time bus tracking for Haryana Roadways. Track your bus live!', 'info'),
  ('Holiday Schedule', 'Buses will operate on reduced schedule on Republic Day (Jan 26).', 'warning')
ON CONFLICT DO NOTHING;
