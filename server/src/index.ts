import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mqtt from 'mqtt';
import { createClient } from 'redis';
import { Pool } from 'pg';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbService } from './db';
import { getGridKey } from './utils';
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
});

async function startServer() {
    // MQTT Connection (GPS Ingestion)
    const mqttClient = mqtt.connect(process.env.MQTT_URL || 'mqtt://localhost:1884');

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
    } catch (err) {
        console.warn('Postgres connection failed, running without persistence');
    }

    mqttClient.on('connect', () => {
        console.log('Backend Client connected to MQTT Broker');
        mqttClient.subscribe('bus/updates/#');
    });

    mqttClient.on('error', (err) => {
        console.warn('MQTT Client Error:', err.message);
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


    const PORT = process.env.PORT || 3000;
    httpServer.listen(PORT, () => {
        console.log(`Backend Server running on port ${PORT}`);
    });
}

startServer().catch(console.error);
