
import psycopg2

DB_HOST = "localhost"
DB_NAME = "hr_db"
DB_USER = "admin"
DB_PASS = "password"

def test_db():
    print("Connecting to DB...")
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASS
        )
        print("Connected.")
        cur = conn.cursor()
        
        print("Attempting to enable PostGIS...")
        try:
            cur.execute("CREATE EXTENSION IF NOT EXISTS postgis;")
            conn.commit()
            print("PostGIS enabled successfully.")
        except Exception as e:
            print(f"Failed to enable PostGIS: {e}")
            conn.rollback()
            
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    test_db()
