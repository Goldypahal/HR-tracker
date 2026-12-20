import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectRedis, healthCheck as redisHealth, disconnectRedis } from './services/redis.service';
import pool, { healthCheck as dbHealth, syncSchema } from './services/db.service';
import authRoutes from './routes/auth.routes';
import busRoutes from './routes/bus.routes';
import routeRoutes from './routes/route.routes';
import scheduleRoutes from './routes/schedule.routes';
import complaintRoutes from './routes/complaint.routes';
import faqRoutes from './routes/faq.routes';
import ticketRoutes from './routes/ticket.routes';
import sosRoutes from './routes/sos.routes';
import adminRoutes from './routes/admin.routes';
import userRoutes from './routes/user.routes';
import notificationRoutes from './routes/notification.routes';

import { setupSocketHandlers } from './services/socket.service';
import { errorHandler } from './middleware/error.middleware';
import { startLocalSimulation } from './services/local-sim.service';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const app = express();
const httpServer = createServer(app);

// CORS Configuration
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests or allowed origins
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-request-id'],
};

// Socket.io Setup
const io = new SocketServer(httpServer, {
  cors: {
    origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1500,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', globalLimiter);

// Specific Anti-Pumping OTP Rate Limiter (Protects against SMS abuse)
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many OTP requests from this network. Please wait 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/send-otp', otpLimiter);

// Kubernetes Probes & Observability
app.get('/health/live', (_req, res) => {
  res.status(200).json({ status: 'alive', uptime: process.uptime() });
});

app.get('/health/ready', async (_req, res) => {
  const [db, redis] = await Promise.all([dbHealth(), redisHealth()]);
  if (db && redis) {
    res.status(200).json({ status: 'ready', database: 'connected', redis: 'connected' });
  } else {
    res.status(503).json({ status: 'unready', database: db ? 'up' : 'down', redis: redis ? 'up' : 'down' });
  }
});

app.get('/health', async (_req, res) => {
  const [db, redis] = await Promise.all([dbHealth(), redisHealth()]);
  res.status(db && redis ? 200 : 503).json({
    status: db && redis ? 'healthy' : 'degraded',
    version: '2.0.0-scale',
    services: { database: db ? 'up' : 'down', redis: redis ? 'up' : 'down' },
    timestamp: new Date().toISOString(),
  });
});

// Metrics endpoint placeholder for Prometheus scraper
app.get('/metrics', (_req, res) => {
  const mem = process.memoryUsage();
  res.set('Content-Type', 'text/plain');
  res.send(
    `# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.\n` +
    `# TYPE process_cpu_seconds_total counter\n` +
    `process_cpu_seconds_total ${process.cpuUsage().user / 1e6}\n` +
    `# HELP process_resident_memory_bytes Resident memory size in bytes.\n` +
    `# TYPE process_resident_memory_bytes gauge\n` +
    `process_resident_memory_bytes ${mem.rss}\n` +
    `# HELP process_heap_used_bytes Heap memory used in bytes.\n` +
    `# TYPE process_heap_used_bytes gauge\n` +
    `process_heap_used_bytes ${mem.heapUsed}\n`
  );
});

// Routes
app.use('/api/auth',          authRoutes);
app.use('/api/buses',         busRoutes);
app.use('/api/routes',        routeRoutes);
app.use('/api/schedule',      scheduleRoutes);
app.use('/api/complaints',    complaintRoutes);
app.use('/api/faq',           faqRoutes);
app.use('/api/tickets',       ticketRoutes);
app.use('/api/sos',           sosRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/notifications', notificationRoutes);

// Root
app.get('/', (_req, res) => {
  res.send('<h1>Haryana Roadways Modular API V2 (Production Scale)</h1>');
});

// Error Handler
app.use(errorHandler);

// Socket Handlers
setupSocketHandlers(io);

// Start
const PORT = Number(process.env.PORT ?? 3000);

const start = async () => {
  try {
    await syncSchema();
    await connectRedis();
    console.log('[Redis] Ready');

    // Attach Redis Adapter for multi-pod Kubernetes autoscaling
    if (process.env.REDIS_URL) {
      try {
        const pubClient = createClient({ url: process.env.REDIS_URL });
        const subClient = pubClient.duplicate();
        await Promise.all([pubClient.connect(), subClient.connect()]);
        io.adapter(createAdapter(pubClient, subClient));
        console.log('[Socket.IO] Redis adapter connected for multi-pod autoscaling');
      } catch (err: any) {
        console.warn('[Socket.IO] Running in single-node mode:', err.message);
      }
    }

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
      // Gated simulation: set ENABLE_SIMULATOR=false to rely strictly on AIS-140 live feed
      if (process.env.ENABLE_SIMULATOR !== 'false') {
        startLocalSimulation(io);
      } else {
        console.log('[Server] Local simulation disabled: live AIS-140 feed active.');
      }
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
};

// Graceful Shutdown
const shutdown = async (signal: string) => {
  console.log(`[Server] Received ${signal}. Initiating graceful shutdown...`);
  httpServer.close(async () => {
    console.log('[Server] HTTP and Socket server closed.');
    try {
      await pool.end();
      console.log('[DB] Pool connections terminated.');
      await disconnectRedis();
      console.log('[Redis] Client disconnected.');
      process.exit(0);
    } catch (err) {
      console.error('[Server] Error during teardown:', err);
      process.exit(1);
    }
  });

  // Force shutdown after 10s timeout
  setTimeout(() => {
    console.error('[Server] Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
