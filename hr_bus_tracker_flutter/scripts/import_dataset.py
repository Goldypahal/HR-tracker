
import os
import glob
import psycopg2
import pandas as pd
import re

# DB Config
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = "hr_db"
DB_USER = "admin"
DB_PASS = "password"

# Paths relative to this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(os.path.dirname(SCRIPT_DIR), 'Dataset')
SCHEMA_FILE = os.path.join(SCRIPT_DIR, 'schema.sql')

def get_db_connection():
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASS
        )
        return conn
    except Exception as e:
        print(f"Error connecting to DB: {e}")
        return None

def run_schema_migration(conn):
    print("Running schema migration...")
    try:
        with open(SCHEMA_FILE, 'r') as f:
            sql = f.read()
        cur = conn.cursor()
        cur.execute(sql)
        conn.commit()
        cur.close()
        print("Schema applied successfully.")
    except Exception as e:
        print(f"Schema migration failed: {e}")
        conn.rollback()

def clean_and_parse_row(row):
    # This function creates a dict from a raw messy line/list
    # Input is a list of strings (columns) from pandas or csv
    # We look for "non-empty" values
    values = [str(x).strip() for x in row if pd.notna(x) and str(x).strip() != '' and str(x).strip().lower() != 'nan']
    
    if not values:
        return None, "Empty row"

    # Heuristic: Valid data usually has at least 3 elements: From, To, Time/Type
    # OR at least 2 elements: From, To (if we infer others)
    if len(values) < 2:
        return None, f"Not enough values: {values}"
        
    entry = {
        "depot": None,
        "from": None,
        "to": None,
        "via": None,
        "time": None,
        "type": "Ordinary", # Default
        "days": "All Days"
    }
    
    # If first item is a number (Serial), skip it
    if values[0].replace('.', '').isdigit():
        values.pop(0)
    
    if not values: 
        return None, "Only serial number"

    # Try to find Time (HH:MM)
    time_pattern = re.compile(r'\d{1,2}[:.]\d{2}') # Match 10:30 or 10.30
    
    time_found = False
    new_values = []
    for v in values:
        if not time_found and time_pattern.search(v) and len(v) < 8: # Short string likely time
            entry["time"] = v.replace('.', ':') # Normalize
            time_found = True
        else:
            new_values.append(v)
            
    values = new_values

    # Try to find Bus Type
    type_found = False
    final_values = []
    for v in values:
        v_lower = v.lower()
        if any(x in v_lower for x in ['ordinary', 'hvac', 'volvo', 'express', 'km', 'hr', 'semideluxe']):
            entry["type"] = v
        elif any(x in v_lower for x in ['daily', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']):
            entry["days"] = v
        elif "depot" in v_lower or "stand" in v_lower:
            # Likely Depot name or header, treat as location if it looks like one, or depot
            if not entry["depot"]:
                entry["depot"] = v
            else:
                final_values.append(v)
        else:
            final_values.append(v)
            
    # Remaining are likely locations
    # Heuristic: [Depot/From, To, Via]
    # Sometimes Depot is not in the row but implied.
    
    if len(final_values) >= 2:
        entry["from"] = final_values[0]
        entry["to"] = final_values[1]
        if len(final_values) > 2:
            entry["via"] = final_values[2]
    elif len(final_values) == 1:
        # Maybe just To? and From is Depot?
        if entry["depot"]:
            entry["from"] = entry["depot"]
            entry["to"] = final_values[0]
        else:
             return None, f"Only one location found: {final_values}"
    else:
        return None, f"No locations found: {values}"

    if not entry["from"] or not entry["to"]:
        return None, f"Missing From/To: {entry}"

    return entry, "Success"

def import_csvs_to_staging(conn):
    print("Clearing old staging data...")
    cur = conn.cursor()
    cur.execute("TRUNCATE TABLE staging_bus_data, stops, routes, trips, stop_times RESTART IDENTITY CASCADE;")
    conn.commit()
    
    print(f"Importing CSVs to Staging from {DATASET_DIR}...")
    csv_files = glob.glob(os.path.join(DATASET_DIR, "*.csv"))
    
    if not csv_files:
        print("No CSV files found!")
        return

    total_imported = 0
    total_skipped = 0
    
    for filepath in csv_files:
        print(f"Processing {filepath}...")
        try:
            # Read with pandas, assuming no header initially to capture everything
            df = pd.read_csv(filepath, header=None, dtype=str) # Read all as string
            
            for index, row in df.iterrows():
                data, msg = clean_and_parse_row(row.tolist())
                if data:
                    cur.execute("""
                        INSERT INTO staging_bus_data 
                        (depot_name, from_stop, to_stop, via_stop, departure_time, bus_type, operating_days, raw_source_file)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """, (
                        data['depot'], data['from'], data['to'], data['via'], 
                        data['time'], data['type'], data['days'], os.path.basename(filepath)
                    ))
                    total_imported += 1
                else:
                    total_skipped += 1
            
            conn.commit()
        except Exception as e:
            print(f"Error processing file {filepath}: {e}")
            conn.rollback()

    print(f"Staging complete. Imported {total_imported} rows. Skipped {total_skipped}.")
    cur.close()

def normalize_data(conn):
    print("Normalizing data from Staging to Production tables...")
    cur = conn.cursor()
    
    try:
        # 1. Populate Stops (From, To) only
        print("Populating Stops...")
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
        conn.commit()
        
        # 2. Iterate Staging Data to Build Routes, Trips, StopTimes
        print("Processing Staging Rows to build Trips...")
        cur.execute("""
            SELECT staging_id, from_stop, to_stop, via_stop, departure_time, bus_type, operating_days
            FROM staging_bus_data
        """)
        rows = cur.fetchall()
        
        # Pre-fetch cache for stops to avoid validation queries
        cur.execute("SELECT stop_name, stop_id FROM stops")
        stop_map = {row[0]: row[1] for row in cur.fetchall()}
        
        # Cache for routes: (origin_id, dest_id) -> route_id
        cur.execute("SELECT origin_stop_id, dest_stop_id, route_id FROM routes")
        route_map = {(row[0], row[1]): row[2] for row in cur.fetchall()}
        
        inserted_trips = 0
        
        for row in rows:
            staging_id, from_s, to_s, via_s, dep_time, b_type, op_days = row
            
            if from_s not in stop_map or to_s not in stop_map:
                continue
                
            origin_id = stop_map[from_s]
            dest_id = stop_map[to_s]
            
            # 1. Get or Create Route
            route_key = (origin_id, dest_id)
            if route_key not in route_map:
                route_name = f"{from_s} - {to_s}"
                cur.execute("""
                    INSERT INTO routes (origin_stop_id, dest_stop_id, via_description, route_name)
                    VALUES (%s, %s, %s, %s) RETURNING route_id
                """, (origin_id, dest_id, via_s, route_name))
                route_id = cur.fetchone()[0]
                route_map[route_key] = route_id
            else:
                route_id = route_map[route_key]
                
            # 2. Create Trip
            # NOTE: We create a new trip for EVERY staging row, even if similar.
            # This is because they have different times or source files, and we don't have enough info to group them yet.
            cur.execute("""
                INSERT INTO trips (route_id, bus_type, operating_days)
                VALUES (%s, %s, %s) RETURNING trip_id
            """, (route_id, b_type, op_days))
            trip_id = cur.fetchone()[0]
            
            # 3. Create Stop Times
            # Origin - Seq 1
            if dep_time:
                try:
                    cur.execute("""
                        INSERT INTO stop_times (trip_id, stop_id, departure_time, stop_sequence)
                        VALUES (%s, %s, %s::time, 1)
                    """, (trip_id, origin_id, dep_time))
                except Exception:
                     # Fallback if time is bad or null
                    cur.execute("""
                        INSERT INTO stop_times (trip_id, stop_id, stop_sequence)
                        VALUES (%s, %s, 1)
                    """, (trip_id, origin_id))
            else:
                 cur.execute("""
                    INSERT INTO stop_times (trip_id, stop_id, stop_sequence)
                    VALUES (%s, %s, 1)
                """, (trip_id, origin_id))
            
            # Destination - Seq 2
            cur.execute("""
                INSERT INTO stop_times (trip_id, stop_id, stop_sequence)
                VALUES (%s, %s, 2)
            """, (trip_id, dest_id))
            
            inserted_trips += 1
            
            if inserted_trips % 1000 == 0:
                print(f"Processed {inserted_trips} trips...")
                conn.commit()

        conn.commit()
        print(f"Normalization complete. Created {inserted_trips} trips.")
        
    except Exception as e:
        print(f"Normalization failed: {e}")
        conn.rollback()

def main():
    conn = get_db_connection()
    if not conn:
        return
        
    run_schema_migration(conn)
    import_csvs_to_staging(conn)
    normalize_data(conn)
    conn.close()

if __name__ == "__main__":
    main()
