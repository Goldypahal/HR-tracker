
import psycopg2

DB_HOST = "localhost"
DB_NAME = "hr_db"
DB_USER = "admin"
DB_PASS = "password"

def check_counts():
    print("Checking database counts...")
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASS
        )
        cur = conn.cursor()
        
        tables = ['staging_bus_data', 'stops', 'routes', 'trips', 'stop_times']
        for t in tables:
            cur.execute(f"SELECT count(*) FROM {t};")
            count = cur.fetchone()[0]
            print(f"{t}: {count}")
            
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_counts()
