require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

const COORDS = {
    'SONIPAT': { lat: 28.9950, lng: 77.0151 },
    'PANIPAT': { lat: 29.3909, lng: 76.9635 },
    'DELHI': { lat: 28.6139, lng: 77.2090 },
    'GURGAON': { lat: 28.4595, lng: 77.0266 },
    'ROHTAK': { lat: 28.8955, lng: 76.6066 },
    'AMBALA': { lat: 30.3782, lng: 76.7767 },
    'HISAR': { lat: 29.1492, lng: 75.7217 },
};

async function seed() {
    try {
        console.log('Seeding active buses...');
        
        // 1. Get some schedules
        const schedules = await pool.query("SELECT * FROM bus_schedule LIMIT 50");
        
        if (schedules.rows.length === 0) {
            console.log('No schedules found to seed from!');
            return;
        }

        // 2. Insert into 'buses' table
        for (let i = 0; i < schedules.rows.length; i++) {
            const s = schedules.rows[i];
            const busId = `BUS-${1000 + i}`;
            const gpsId = `GPS-${2000 + i}`;
            
            await pool.query(
                `INSERT INTO buses (id, busNo, gpsId, source, destination, via, departureTime, depot, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                 ON CONFLICT (gpsId) DO NOTHING`,
                [
                    busId,
                    s.bus_number || `HR-${50 + i}A-${i}${i}`,
                    gpsId,
                    s.source || 'SONIPAT',
                    s.destination || 'DELHI',
                    s.via || '',
                    s.departure_time || '08:00 AM',
                    s.depot_name || 'SONIPAT',
                    i % 5 === 0 ? 'Stopped' : 'Active'
                ]
            );
            
            // 3. Add initial location history
            const start = COORDS[s.source?.toUpperCase()] || COORDS['SONIPAT'];
            await pool.query(
                `INSERT INTO bus_location_history (time, bus_id, lat, lng, speed, heading, grid_key)
                 VALUES (NOW(), $1, $2, $3, $4, $5, $6)`,
                [gpsId, start.lat, start.lng, 0, 0, 'grid-default']
            );
        }

        console.log(`Successfully seeded ${schedules.rows.length} buses.`);
    } catch (err) {
        console.error('Seed error:', err);
    } finally {
        await pool.end();
    }
}

seed();
