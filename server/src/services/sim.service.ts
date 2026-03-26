import mqtt from 'mqtt';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const client = mqtt.connect('mqtt://localhost:1884');

const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});

// Coordinate mapping for major towns in HR
const COORDS: Record<string, { lat: number, lng: number }> = {
    'SIRSA': { lat: 29.5334, lng: 75.0177 },
    'DELHI': { lat: 28.6139, lng: 77.2090 },
    'CHANDIGARH': { lat: 30.7333, lng: 76.7794 },
    'REWARI': { lat: 28.1833, lng: 76.6167 },
    'GURGAON': { lat: 28.4595, lng: 77.0266 },
    'GURUGRAM': { lat: 28.4595, lng: 77.0266 },
    'HISAR': { lat: 29.1492, lng: 75.7217 },
    'ROHTAK': { lat: 28.8955, lng: 76.6066 },
    'PANIPAT': { lat: 29.3909, lng: 76.9635 },
    'SONIPAT': { lat: 28.9950, lng: 77.0151 },
    'AMBALA': { lat: 30.3782, lng: 76.7767 },
    'BHIWANI': { lat: 28.7907, lng: 76.1322 },
    'KARNAL': { lat: 29.6857, lng: 76.9907 },
    'FATEHABAD': { lat: 29.5122, lng: 75.4520 },
    'JIND': { lat: 29.3176, lng: 76.3174 },
    'KAITHAL': { lat: 29.8035, lng: 76.3996 },
    'KURUKSHETRA': { lat: 29.9691, lng: 76.8783 },
    'PALWAL': { lat: 28.1447, lng: 77.3323 },
    'SANGRIYA': { lat: 29.7997, lng: 74.4534 },
    'NARNAUL': { lat: 28.0444, lng: 76.1056 },
    'BALLABGARH': { lat: 28.3392, lng: 77.3276 },
    'HANUMANGARH': { lat: 29.5857, lng: 74.3217 },
    'GANGANAGAR': { lat: 29.9167, lng: 73.8833 },
    'ELLENABAD': { lat: 29.4475, lng: 74.6542 },
    'BIKANER': { lat: 28.0222, lng: 73.3119 },
    'HANSI': { lat: 29.1000, lng: 75.9667 },
    'MEHAM': { lat: 28.9667, lng: 76.2833 },
    'GOHANA': { lat: 29.1333, lng: 76.7000 },
    'BAHADURGARH': { lat: 28.6900, lng: 76.9200 },
    'CHOTALA': { lat: 29.9800, lng: 74.6500 },
    'Mallekan': { lat: 29.5500, lng: 74.9000 },
    'DABWALI': { lat: 29.9800, lng: 74.7200 },
    'PANCHKULA': { lat: 30.6942, lng: 76.8606 },
    'KALKA': { lat: 30.8333, lng: 76.9333 },
};

interface SimulatedBus {
    id: string;
    source: string;
    destination: string;
    lastUpdate: number;
    progress: number; // 0 to 1
    speed: number;    // increment per interval
}

let activeBuses: SimulatedBus[] = [];

export async function initializeSimulation() {
    try {
        const result = await pgPool.query('SELECT DISTINCT source, destination, operator FROM bus_schedule LIMIT 200');
        activeBuses = result.rows.map((row: any, idx: number) => ({
            id: `${row.operator}-${idx}`,
            source: row.source.toUpperCase(),
            destination: row.destination.toUpperCase(),
            lastUpdate: Date.now(),
            progress: Math.random(), // Start at random positions
            speed: 0.002 + Math.random() * 0.005
        })).filter(b => COORDS[b.source] && COORDS[b.destination]);

        console.log(`Started simulation for ${activeBuses.length} buses.`);
    } catch (err) {
        console.error('Failed to init simulation:', err);
    }
}

function lerp(start: number, end: number, t: number) {
    return start + (end - start) * t;
}

client.on('connect', () => {
    console.log('Simulator connected to MQTT');
    initializeSimulation();

    setInterval(() => {
        activeBuses.forEach(bus => {
            bus.progress += bus.speed;
            if (bus.progress > 1) {
                bus.progress = 0; // Loop back
            }

            const start = COORDS[bus.source];
            const end = COORDS[bus.destination];

            if (!start || !end) return;

            const currentLat = lerp(start.lat, end.lat, bus.progress);
            const currentLng = lerp(start.lng, end.lng, bus.progress);

            const update = {
                number: bus.id,
                lat: currentLat,
                lng: currentLng,
                speed: Math.floor(40 + Math.random() * 40),
                timestamp: new Date().toISOString(),
                source: bus.source,
                destination: bus.destination,
                status: 'active'
            };

            client.publish(`bus/updates/${bus.id}`, JSON.stringify(update));
        });
    }, 3000);
});
