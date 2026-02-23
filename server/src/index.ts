import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import { parseRoadwaysPDF } from './pdf_parser';
import { initializeSimulation } from './simulator';
import mqtt from 'mqtt';
import { createClient } from 'redis';
import { Pool } from 'pg';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbService } from './db';
import { getGridKey } from './utils';
import { initializeDB } from './schema';
import Aedes from 'aedes';
import { createServer as createNetServer } from 'net';

dotenv.config();

const app = express();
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

// Initialize Aedes Packet Broker (Embedded MQTT)
const aedes = new Aedes();
const mqttServer = createNetServer(aedes.handle);
const MQTT_PORT = 1884;

mqttServer.listen(MQTT_PORT, function () {
    console.log('Embedded MQTT Broker running on port', MQTT_PORT);
    startServer().catch(console.error);
});

async function startServer() {
    // MQTT Connection (GPS Ingestion)
    const mqttUrl = process.env.MQTT_URL || 'mqtt://127.0.0.1:1884';
    const mqttClient = mqtt.connect(mqttUrl);

    mqttClient.on('connect', () => {
        console.log('Backend Client connected to MQTT Broker');
        mqttClient.subscribe('bus/updates/#');
    });

    mqttClient.on('error', (err) => {
        console.error('MQTT Client Error:', err.message);
        console.error('Full Error:', err);
    });

    mqttClient.on('message', async (topic, message) => {
        const payload = message.toString();
        try {
            const data = JSON.parse(payload);
            const gridKey = getGridKey(data.lat, data.lng);

            // Broadcast to WebSocket Room corresponding to the Grid Key
            io.to(gridKey).emit('bus_location', data);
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
                    <code>/api/buses</code>, <code>/api/schedule</code>, <code>/api/depots</code>
                </div>
            </div>
        `);
    });

    // GET All Buses
    app.get('/api/buses', async (req, res) => {
        try {
            const buses = await dbService.getBuses();
            // Map DB schema to Frontend Schema if needed, but keeping it simple for now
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

    // GET Distinct Depots (Sources and Destinations)
    app.get('/api/depots', async (req, res) => {
        try {
            const result = await pgPool.query(`
                SELECT DISTINCT UPPER(TRIM(source)) as name FROM bus_schedule WHERE source IS NOT NULL
                UNION
                SELECT DISTINCT UPPER(TRIM(destination)) as name FROM bus_schedule WHERE destination IS NOT NULL
                ORDER BY name
            `);

            res.json(result.rows.map(r => r.name));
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
        const { source, destination, via, departure_time, operator, service_type } = req.body;
        try {
            await pgPool.query(
                `UPDATE bus_schedule 
                 SET source = $1, destination = $2, via = $3, departure_time = $4, operator = $5, service_type = $6 
                 WHERE id = $7`,
                [source, destination, via, departure_time, operator, service_type, req.params.id]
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

    const PORT = process.env.PORT || 3000;
    httpServer.listen(PORT, () => {
        console.log(`Backend Server running on port ${PORT}`);
    });
}

// startServer() is now called from mqttServer.listen callback
