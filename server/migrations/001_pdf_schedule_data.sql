-- Migration: Load PDF bus schedule data into bus_schedule table
-- Run date: 2026-04-01
-- Source: 23 PDFs from Data-Pdfs/ folder ingested via ingest_pdfs.py
-- Adds 8,703 new unique routes from various Haryana Roadways depots

-- Step 1: Create staging table (run ingest_pdfs.py first)
-- Step 2: Create production table (run ingest_pdfs.py first)
-- Step 3: Migrate into main bus_schedule table used by the backend API

INSERT INTO bus_schedule (sr_no, depot_name, source, destination, via, departure_time, service_type, operator, service_days)
SELECT
    bs.route_name                AS sr_no,
    bs.depot                     AS depot_name,
    bs.from_stop                 AS source,
    bs.to_stop                   AS destination,
    bs.via,
    bs.departure_time::TEXT      AS departure_time,
    bs.service_type,
    bs.operator,
    bs.service_days
FROM bus_schedules bs
WHERE NOT EXISTS (
    SELECT 1 FROM bus_schedule old
    WHERE LOWER(old.source)      = LOWER(bs.from_stop)
      AND LOWER(old.destination) = LOWER(bs.to_stop)
      AND old.departure_time     = bs.departure_time::TEXT
)
AND bs.from_stop IS NOT NULL
AND bs.to_stop IS NOT NULL;
