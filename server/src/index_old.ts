import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import { parseRoadwaysPDF } from './pdf-parser';
import { initializeSimulation } from './sim-service';
import mqtt from 'mqtt';
import { createClient } from 'redis';
import { Pool } from 'pg';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbService } from './db-service';
import { getGridKey } from './utils';
import { initializeDB } from './db-schema';
import { Kafka } from 'kafkajs';
import helmet from 'helmet';
import compression from 'compression';

dotenv.config();

const kafka = new Kafka({
    clientId: 'hr-backend',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',')
});

const producer = kafka.producer();
const app = express();

// PHASE 3: High Scale Security & Performance
app.use(helmet()); 
app.use(compression()); 

app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow all for demo
        methods: ["GET", "POST"]
    }
});

// Database & Cache Connections
console.log('Connecting to Redis:', process.env.REDIS_URL || 'redis://localhost:6379');
console.log('Connecting to Postgres:', process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db');

const redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});

// Start the application server
startServer().catch(console.error);

async function startServer() {
    // MQTT Connection (GPS Ingestion)
    const mqttUrl = process.env.MQTT_URL || 'mqtt://127.0.0.1:1883';
    const mqttClient = mqtt.connect(mqttUrl);

    mqttClient.on('connect', () => {
        console.log('Backend Client connected to MQTT Broker');
        mqttClient.subscribe('bus/updates/#');
    });

    mqttClient.on('error', (err) => {
        console.error('MQTT Client Error:', err.message);
        console.error('Full Error:', err);
    });

    // Connect Kafka Producer
    await producer.connect();
    console.log('Kafka Producer Connected');

    mqttClient.on('message', async (topic, message) => {
        const payload = message.toString();
        try {
            const data = JSON.parse(payload);
            const busId = data.id || data.busId || data.busNo;
            const gridKey = getGridKey(data.lat, data.lng);

            // 1. Cache latest location in Redis (Fast UI updates)
            await redisClient.hSet('bus_locations', busId, JSON.stringify({
                ...data,
                timestamp: new Date().toISOString()
            }));

            // 2. Produce to Kafka (Async Persistence Bundle)
            // This replaces direct PG insert for massive scale-out
            await producer.send({
                topic: 'gps_updates',
                messages: [{ 
                    key: busId, 
                    value: JSON.stringify({ ...data, gridKey, time: new Date().toISOString() }) 
                }],
            });

            // 3. Broadcast to all clients
            io.emit('bus_location', data);
        } catch (e) {
            console.error('Error processing MQTT message', e);
        }
    });

    // Try connecting to Redis (Optional)
    try {
        await redisClient.connect();
        console.log('Connected to Redis');
    } catch (err) {
        console.warn('Redis connection failed, running without cache/stream persistence');
    }

    // Try connecting to Postgres (Optional)
    try {
        await pgPool.query('SELECT NOW()');
        console.log('Connected to Postgres');
        // Initialize DB Schema
        await pgPool.query(initializeDB);
        console.log('Database Schema Initialized');
    } catch (err) {
        console.warn('Postgres connection failed, running without persistence');
    }

    // Start Simulation of 100 buses
    initializeSimulation().catch(console.error);

    io.on('connection', (socket) => {
        console.log('User connected to WebSocket', socket.id);
        socket.emit('status', { message: 'Connected to HR Real-time Server' });

        // Handle Viewport Subscriptions
        socket.on('subscribe_viewport', (gridKeys: string[]) => {
            // Leave all previous rooms (except default room)
            const currentRooms = Array.from(socket.rooms);
            currentRooms.forEach(room => {
                if (room !== socket.id) socket.leave(room);
            });

            // Join new grid rooms
            gridKeys.forEach(key => socket.join(key));
        });
    });

    // --- REST API ROUTES ---
    // API routes defined below

    // Root route / Health check
    app.get('/', (req, res) => {
        res.send(`
            <div style="font-family: sans-serif; padding: 2rem; text-align: center;">
                <h1 style="color: #2196F3;">HR Bus Tracker Backend</h1>
                <p>Server is running successfully.</p>
                <div style="margin-top: 1rem; color: #666;">
                    Available endpoints: <br>
                    <code>/api/buses</code>, <code>/api/buses/live</code>, <code>/api/schedule</code>, <code>/api/depots</code>
                </div>
            </div>
        `);
    });

    // GET Live Bus Locations from Redis Cache (Phase 1 scaling requirement)
    app.get('/api/buses/live', async (req, res) => {
        try {
            const locations = await redisClient.hGetAll('bus_locations');
            const formatted = Object.values(locations).map(l => JSON.parse(l));
            res.json(formatted);
        } catch (err) {
            console.error('Redis fetch error:', err);
            res.status(500).json({ error: 'Failed to fetch live locations' });
        }
    });

    // GET All Buses (With Redis Cache-Aside)
    app.get('/api/buses', async (req, res) => {
        const CACHE_KEY = 'cache:buses';
        try {
            // Check cache first
            const cached = await redisClient.get(CACHE_KEY);
            if (cached) {
                return res.json(JSON.parse(cached));
            }

            const buses = await dbService.getBuses();
            const formattedBuses = buses.map((b: any) => ({
                id: b.id,
                busNo: b.busNo,
                gpsId: b.gpsId,
                from: b.source,
                to: b.destination,
                via: b.via,
                time: b.departureTime,
                depot: b.depot,
                status: b.status
            }));

            // Store in cache for 5 minutes
            await redisClient.setEx(CACHE_KEY, 300, JSON.stringify(formattedBuses));
            
            res.json(formattedBuses);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch buses' });
        }
    });

    // ADD Bus
    app.post('/api/buses', async (req, res) => {
        try {
            await dbService.addBus(req.body);
            // Trigger update to all admins/clients if needed
            res.json({ success: true, message: 'Bus added successfully' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to add bus' });
        }
    });

    // DELETE Bus
    app.delete('/api/buses/:id', async (req, res) => {
        try {
            await dbService.deleteBus(req.params.id);
            res.json({ success: true, message: 'Bus deleted successfully' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to delete bus' });
        }
    });

    // GET Distinct Depots (With Redis Cache-Aside)
    app.get('/api/depots', async (req, res) => {
        const CACHE_KEY = 'cache:depots';
        try {
            const cached = await redisClient.get(CACHE_KEY);
            if (cached) return res.json(JSON.parse(cached));

            const result = await pgPool.query(`
                SELECT DISTINCT source as name FROM bus_schedule WHERE source IS NOT NULL
                UNION
                SELECT DISTINCT destination as name FROM bus_schedule WHERE destination IS NOT NULL
            `);

            // ... (KNOWN_CITIES logic remains the same)
            const KNOWN_CITIES = [
                'AGRA', 'AJMER', 'ALIGARH', 'ALWAR', 'AMBALA', 'AMRITSAR', 'BAHADURGARH',
                'BALLABGARH', 'BATHINDA', 'BAWAL', 'BHARATPUR', 'BHIWANI', 'BIKANER',
                'CHANDIGARH', 'CHARKHI DADRI', 'DADRI', 'DEHRADUN', 'DELHI', 'DHARAMSHALA',
                'FARIDABAD', 'FATEHABAD', 'FIROZPUR', 'GANGANAGAR', 'GOHANA', 'GURUGRAM',
                'HALDWANI', 'HANSI', 'HARIDWAR', 'HISAR', 'HODAL', 'JAIPUR', 'JALANDHAR',
                'JAMMU', 'JHAJJAR', 'JIND', 'JODHPUR', 'KAITHAL', 'KARNAL', 'KATRA',
                'KOTDWAR', 'KOTPUTLI', 'KURUKSHETRA', 'LOHARU', 'LUDHIANA', 'MATHURA',
                'MEERUT', 'MOHALI', 'MORADABAD', 'NARNAUL', 'NUH', 'PALWAL', 'PANCHKULA',
                'PANIPAT', 'PATHANKOT', 'PATIALA', 'PEHOWA', 'REWARI', 'RISHIKESH',
                'ROHTAK', 'SALASAR', 'SHIMLA', 'SIRSA', 'SOHNA', 'SONIPAT', 'TOHANA',
                'TOSHAM', 'YAMUNANAGAR', 'ZIRAKPUR'
            ];

            const uniqueCities = new Set<string>();
            result.rows.forEach(r => {
                if (!r.name) return;
                const upperName = r.name.toUpperCase();
                if (KNOWN_CITIES.includes(upperName.trim())) {
                    uniqueCities.add(upperName.trim());
                    return;
                }
                const parts = upperName.split(/[-\/,\s()\.]+/);
                parts.forEach((part: string) => {
                    const cleaned = part.replace(/[^A-Z]/g, '').trim();
                    if (KNOWN_CITIES.includes(cleaned)) uniqueCities.add(cleaned);
                });
            });

            const finalCities = Array.from(uniqueCities).sort();
            await redisClient.setEx(CACHE_KEY, 3600, JSON.stringify(finalCities)); // Cache for 1 hour
            res.json(finalCities);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to fetch depots' });
        }
    });

    // GET Bus Schedule
    app.get('/api/schedule', async (req, res) => {
        try {
            const { source, destination } = req.query;
            let query = 'SELECT * FROM bus_schedule';
            const params: any[] = [];

            if (source || destination) {
                query += ' WHERE';
                if (source) {
                    query += ' source ILIKE $1';
                    params.push(`%${source}%`);
                }
                if (destination) {
                    if (source) query += ' AND';
                    query += ` destination ILIKE $${params.length + 1}`;
                    params.push(`%${destination}%`);
                }
            }

            const result = await pgPool.query(query, params);
            res.json(result.rows);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to fetch schedule' });
        }
    });

    // POST New Bus Schedule entry
    app.post('/api/schedule', async (req, res) => {
        const { source, destination, via, departure_time, operator, service_type, bus_number, gps_id } = req.body;
        try {
            await pgPool.query(
                `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, bus_number, gps_id) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [source, destination, via, departure_time, operator, service_type, bus_number, gps_id]
            );
            res.json({ success: true, message: 'Schedule entry created' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to create schedule entry' });
        }
    });

    // --- MULTI-ROUTE TRIP PLANNER ---
    // Finds direct routes and 1-stop connecting routes by parsing through intermediate via stops
    app.get('/api/route-planner', async (req, res) => {
        try {
            const { source, destination } = req.query;
            if (!source || !destination) {
                return res.status(400).json({ error: 'Source and destination required' });
            }

            const srcStr = (source as string).toUpperCase().trim();
            const destStr = (destination as string).toUpperCase().trim();

            // Ensure srcStr and destStr exist anywhere in the route string in the correct order
            const searchPattern = `%${srcStr}%${destStr}%`;

            // 1. Check for DIRECT connections where both source and destination exist sequentially in the route progression
            const directQuery = `
                SELECT id, source, destination, via, departure_time, operator, service_type, 'Direct' as type
                FROM bus_schedule
                WHERE (source || ' ' || COALESCE(via, '') || ' ' || destination) ILIKE $1
                ORDER BY departure_time ASC
                LIMIT 15
            `;
            const directResult = await pgPool.query(directQuery, [searchPattern]);

            // 2. Build 1-stop connections if requested
            const connectionQuery = `
                SELECT 
                    a.id as leg1_id, a.source as origin, a.destination as transfer_station, a.departure_time as leg1_time,
                    b.id as leg2_id, b.source, b.destination as final_destination, b.departure_time as leg2_time,
                    '1-Stop' as type
                FROM bus_schedule a
                JOIN bus_schedule b ON a.destination = b.source
                WHERE (a.source || ' ' || COALESCE(a.via, '') || ' ' || a.destination) ILIKE $1
                  AND (b.source || ' ' || COALESCE(b.via, '') || ' ' || b.destination) ILIKE $2
                  AND a.id != b.id
                ORDER BY a.departure_time ASC
                LIMIT 10
            `;
            const connResult = await pgPool.query(connectionQuery, [`%${srcStr}%`, `%${destStr}%`]);

            res.json({
                directRoutes: directResult.rows,
                connectingRoutes: connResult.rows
            });

        } catch (err) {
            console.error('Route Planner Error:', err);
            res.status(500).json({ error: 'Failed to plan route' });
        }
    });

    // --- FARE CALCULATOR ---
    // Simple mock estimation based on random bounds since we don't have lat/long for all depots
    app.get('/api/fare', async (req, res) => {
        try {
            const { source, destination } = req.query;
            if (!source || !destination) {
                return res.status(400).json({ error: 'Source and destination required' });
            }

            // Mock distance-based logic. 
            // In a real app we'd query OSRM or Google Maps for KM distance.
            const generateConsistentFare = (s: string, d: string) => {
                const combined = s + d;
                let hash = 0;
                for (let i = 0; i < combined.length; i++) {
                    hash = combined.charCodeAt(i) + ((hash << 5) - hash);
                }
                const baseFare = 30; // Min ₹30
                const multiplier = Math.abs(hash % 200); // Up to +₹200
                return baseFare + multiplier;
            };

            const fare = generateConsistentFare(source as string, destination as string);

            res.json({
                source,
                destination,
                fare_amount: fare,
                currency: 'INR'
            });
        } catch (err) {
            res.status(500).json({ error: 'Failed to calculate fare' });
        }
    });

    // --- DIGITAL TICKETING ---
    app.post('/api/tickets', async (req, res) => {
        try {
            const { user_id, source, destination, fare_amount } = req.body;

            // Generate a fake crypto signature for the QR code
            const qr_signature = Buffer.from(`${user_id}-${source}-${destination}-${Date.now()}`).toString('base64');

            const result = await pgPool.query(
                `INSERT INTO tickets (user_id, source, destination, fare_amount, qr_signature) 
                 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
                [user_id, source, destination, fare_amount, qr_signature]
            );

            res.json({ success: true, ticket: result.rows[0] });
        } catch (err) {
            console.error('Ticketing Error:', err);
            res.status(500).json({ error: 'Failed to generate ticket' });
        }
    });

    app.get('/api/tickets/:user_id', async (req, res) => {
        try {
            const result = await pgPool.query(
                'SELECT * FROM tickets WHERE user_id = $1 ORDER BY purchase_date DESC',
                [req.params.user_id]
            );
            res.json(result.rows);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch tickets' });
        }
    });

    // --- EMERGENCY SOS ---
    app.post('/api/sos', async (req, res) => {
        try {
            const { user_id, lat, lng, bus_id } = req.body;

            await pgPool.query(
                `INSERT INTO sos_alerts (user_id, lat, lng, bus_id) VALUES ($1, $2, $3, $4)`,
                [user_id, lat, lng, bus_id]
            );

            // Broadcast high-priority alert to all connected admin dashboards
            io.emit('sos_alert_triggered', {
                user_id, lat, lng, bus_id, timestamp: new Date()
            });

            res.json({ success: true, message: 'SOS signal broadcasted successfully.' });
        } catch (err) {
            console.error('SOS Error:', err);
            res.status(500).json({ error: 'Failed to process SOS signal' });
        }
    });

    // --- ADMIN ACCESS: SCHEDULE MANAGEMENT ---

    // DELETE Bus Schedule entry
    app.delete('/api/admin/schedule/:id', async (req, res) => {
        try {
            await pgPool.query('DELETE FROM bus_schedule WHERE id = $1', [req.params.id]);
            res.json({ success: true, message: 'Schedule entry deleted' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to delete schedule entry' });
        }
    });

    // UPDATE Bus Schedule entry
    app.patch('/api/admin/schedule/:id', async (req, res) => {
        const { source, destination, via, departure_time, operator, service_type, bus_number, gps_id } = req.body;
        try {
            await pgPool.query(
                `UPDATE bus_schedule 
                 SET source = $1, destination = $2, via = $3, departure_time = $4, operator = $5, service_type = $6, bus_number = $7, gps_id = $8 
                 WHERE id = $9`,
                [source, destination, via, departure_time, operator, service_type, bus_number, gps_id, req.params.id]
            );
            res.json({ success: true, message: 'Schedule entry updated' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to update schedule entry' });
        }
    });

    // BULK DELETE / CLEAR Schedules (Maintenance)
    app.delete('/api/admin/schedule/bulk/clear', async (req, res) => {
        try {
            await pgPool.query('DELETE FROM bus_schedule');
            res.json({ success: true, message: 'All schedules cleared' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Failed to clear schedules' });
        }
    });

    // --- ADMIN ACCESS: PDF DATA SYNC ---

    const upload = multer({ storage: multer.memoryStorage() });

    app.post('/api/admin/upload-pdf', upload.single('file'), async (req: any, res: any) => {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        try {
            console.log(`Processing PDF upload: ${req.file.originalname}`);
            const entries = await parseRoadwaysPDF(req.file.buffer);
            console.log(`Extracted ${entries.length} entries from PDF`);

            // Bulk insert into database
            for (const entry of entries) {
                await pgPool.query(
                    `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, sr_no) 
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [entry.source, entry.destination, entry.via, entry.departure_time, entry.operator, entry.service_type, entry.sr_no]
                );
            }

            res.json({
                success: true,
                message: `Successfully processed and imported ${entries.length} schedules.`,
                count: entries.length
            });
        } catch (err) {
            console.error('PDF Processing Error:', err);
            res.status(500).json({ error: 'Failed to process PDF file' });
        }
    });

    app.post('/api/admin/upload-buses-pdf', upload.single('file'), async (req: any, res: any) => {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        try {
            console.log(`Processing Fleet Hardware PDF upload: ${req.file.originalname}`);
            // Mocking the PDF processing logic here since we don't have a specific parser yet
            setTimeout(() => {
                res.json({
                    success: true,
                    message: `Hardware registry pseudo-synced from PDF.`,
                    count: 0
                });
            }, 1000);
        } catch (err) {
            console.error('Fleet PDF Processing Error:', err);
            res.status(500).json({ error: 'Failed to process Fleet PDF file' });
        }
    });

    // FAQ Routes
    app.get('/api/faqs', async (req, res) => {
        try {
            const faqs = await dbService.getFaqs();
            res.json(faqs);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch FAQs' });
        }
    });

    app.post('/api/faqs', async (req, res) => {
        try {
            const faq = await dbService.addFaq(req.body);
            res.json(faq);
        } catch (err) {
            res.status(500).json({ error: 'Failed to add FAQ' });
        }
    });

    app.post('/api/faqs/:id/reply', async (req, res) => {
        try {
            await dbService.addReply(parseInt(req.params.id), req.body);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: 'Failed to add reply' });
        }
    });

    app.delete('/api/faqs/:id', async (req, res) => {
        try {
            await dbService.deleteFaq(parseInt(req.params.id));
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: 'Failed to delete FAQ' });
        }
    });

    // Complaint Routes
    app.get('/api/complaints', async (req, res) => {
        try {
            const { userId } = req.query;
            const complaints = await dbService.getComplaints(userId as string);
            res.json(complaints);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch complaints' });
        }
    });

    app.post('/api/complaints', async (req, res) => {
        try {
            const complaint = await dbService.addComplaint(req.body);
            res.json(complaint);
        } catch (err) {
            res.status(500).json({ error: 'Failed to register complaint' });
        }
    });

    app.patch('/api/complaints/:id/status', async (req, res) => {
        try {
            await dbService.updateComplaintStatus(parseInt(req.params.id), req.body.status);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: 'Failed to update status' });
        }
    });

    app.delete('/api/complaints/:id', async (req, res) => {
        try {
            await dbService.deleteComplaint(parseInt(req.params.id));
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: 'Failed to delete complaint' });
        }
    });

    app.delete('/api/buses/:id', async (req, res) => {
        try {
            await dbService.deleteBus(req.params.id);
            res.json({ success: true });
        } catch (err) {
            res.status(500).json({ error: 'Failed to decommission bus' });
        }
    });

    const PORT = process.env.PORT || 3000;
    httpServer.listen(PORT, () => {
        console.log(`Backend Server running on port ${PORT}`);
    });
}

// startServer() is now called from mqttServer.listen callback
