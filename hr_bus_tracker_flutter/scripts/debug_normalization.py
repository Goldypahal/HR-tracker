
import psycopg2

DB_HOST = "localhost"
DB_NAME = "hr_db"
DB_USER = "admin"
DB_PASS = "password"

def debug_norm():
    print("Connecting...")
    conn = psycopg2.connect(
        host=DB_HOST,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )
    conn.autocommit = True # To see immediate effects or errors without rollback blocking everything
    cur = conn.cursor()
    
    print("0. Cleaning old data...")
    try:
        cur.execute("TRUNCATE TABLE stop_times, trips, routes, stops RESTART IDENTITY CASCADE;")
        print("   Tables truncated.")
    except Exception as e:
        print(f"   Truncate error (might be empty): {e}")

    print("1. Inserting Stops...")
    try:
        cur.execute("""
            INSERT INTO stops (stop_name)
            SELECT DISTINCT from_stop FROM staging_bus_data WHERE from_stop IS NOT NULL
            ON CONFLICT (stop_name) DO NOTHING;
        """)
        
        cur.execute("""
            INSERT INTO stops (stop_name)
            SELECT DISTINCT to_stop FROM staging_bus_data WHERE to_stop IS NOT NULL
            ON CONFLICT (stop_name) DO NOTHING;
        """)
        print(f"Stops inserted.")
    except Exception as e:
        print(f"Stops error: {e}")

    print("2. Inserting Routes...")
    try:
        cur.execute("""
            INSERT INTO routes (origin_stop_id, dest_stop_id, via_description, route_name)
            SELECT DISTINCT 
                s1.stop_id, s2.stop_id, st.via_stop, 
                st.from_stop || ' - ' || st.to_stop
            FROM staging_bus_data st
            JOIN stops s1 ON st.from_stop = s1.stop_name
            JOIN stops s2 ON st.to_stop = s2.stop_name
            WHERE NOT EXISTS (
                SELECT 1 FROM routes r WHERE r.origin_stop_id = s1.stop_id AND r.dest_stop_id = s2.stop_id
            );
        """)
        print(f"Routes inserted: {cur.rowcount}")
    except Exception as e:
        print(f"Routes error: {e}")
        
    print("3. Inserting Trips (Unique by Time)...")
    try:
        # Now we treat every distinct departure time as a unique Trip
        cur.execute("""
            INSERT INTO trips (route_id, bus_type, operating_days, trip_departure_time)
            SELECT DISTINCT
                r.route_id, st.bus_type, st.operating_days, st.departure_time::time
            FROM staging_bus_data st
            JOIN stops s1 ON st.from_stop = s1.stop_name
            JOIN stops s2 ON st.to_stop = s2.stop_name
            JOIN routes r ON r.origin_stop_id = s1.stop_id AND r.dest_stop_id = s2.stop_id
            WHERE st.departure_time IS NOT NULL AND st.departure_time ~ '^\d{1,2}:\d{2}'
        """)
        print(f"Trips inserted: {cur.rowcount}")
    except Exception as e:
        print(f"Trips error: {e}")

    print("4. Inserting StopTimes...")
    try:
        # Match back to the specific trip using Route + Departure Time
        cur.execute("""
             INSERT INTO stop_times (trip_id, stop_id, arrival_time, departure_time, stop_sequence)
             SELECT t.trip_id, r.origin_stop_id, NULL, t.trip_departure_time, 1
             FROM trips t
             JOIN routes r ON t.route_id = r.route_id
             UNION ALL
             SELECT t.trip_id, r.dest_stop_id, st.arrival_time::time, NULL, 2
             FROM trips t
             JOIN routes r ON t.route_id = r.route_id
             JOIN staging_bus_data st ON st.departure_time::time = t.trip_departure_time 
                AND st.bus_type = t.bus_type 
                AND st.operating_days = t.operating_days
                -- We need to match the specific staging row to get the arrival time
                -- Note: This join might be expensive or ambiguous if multiple rows match exactly.
                -- For now, this is a "valid enough" approximation for 1-hop trips.
                AND (st.from_stop || ' - ' || st.to_stop) = (SELECT route_name FROM routes WHERE route_id = t.route_id)
             ON CONFLICT DO NOTHING;
        """)
        print(f"StopTimes inserted: {cur.rowcount}")
    except Exception as e:
        print(f"StopTimes error: {e}")
        
    cur.close()
    conn.close()

if __name__ == "__main__":
    debug_norm()
