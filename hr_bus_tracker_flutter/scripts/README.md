
# Data Import Scripts

This folder contains scripts to import the legacy bus dataset into the new PostgreSQL + PostGIS database.

## Prerequisites
1.  **Backend Database Running**: Ensure the `timescaledb` container is running.
    ```bash
    docker-compose -f ../../docker-compose.yml up -d timescaledb
    ```
2.  **Python Environment**: Ensure Python is installed with `pandas` and `psycopg2`.
    ```bash
    pip install pandas psycopg2
    ```

## Files
-   `schema.sql`: Defines the normalized database schema (Stops, Routes, Trips, StopTimes) and enables PostGIS.
-   `import_dataset.py`: The main ETL script.
    -   Connects to the DB.
    -   Applies `schema.sql`.
    -   Parses the messy CSV files in `../../dataset`.
    -   Loads data into `staging_bus_data`.
    -   Normalizes and inserts data into production tables.

## Usage
Run the script from the project root:
```bash
python scripts/import_dataset.py
```

## Note on Data Quality
The source CSVs are formatted as reports, not strict data files. The script uses a "best-effort" parser to extract Stops, Routes, and Times. 
**Note:** The dataset does not contain GPS coordinates. The `stops` table has a `GEOMETRY` column ready for future updates, but currently, locations will be null.
