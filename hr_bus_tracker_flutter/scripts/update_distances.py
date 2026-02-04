
import psycopg2

# DB Config
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = "hr_db"
DB_USER = "admin"
DB_PASS = "password"

def update_distances():
    print("Updating route distances based on stop locations...")
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASS
        )
        cur = conn.cursor()
        
        # Update distances using PostGIS
        # ST_Distance(geography, geography) returns meters. Convert to KM.
        # We need to join routes to stops (origin) and stops (dest)
        
        cur.execute("""
            UPDATE routes
            SET distance_km = (ST_Distance(s1.location::geography, s2.location::geography) / 1000.0)
            FROM stops s1, stops s2
            WHERE routes.origin_stop_id = s1.stop_id 
              AND routes.dest_stop_id = s2.stop_id
              AND s1.location IS NOT NULL 
              AND s2.location IS NOT NULL;
        """)
        
        count = cur.rowcount
        conn.commit()
        
        print(f"Updated distances for {count} routes.")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    update_distances()
