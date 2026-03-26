import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectRedis, healthCheck as redisHealth } from './services/redis.service';
import { healthCheck as dbHealth, syncSchema } from './services/db.service';
import authRoutes from './routes/auth.routes';
import busRoutes from './routes/bus.routes';
import routeRoutes from './routes/route.routes';
import scheduleRoutes from './routes/schedule.routes';
import complaintRoutes from './routes/complaint.routes';
import faqRoutes from './routes/faq.routes';
import ticketRoutes from './routes/ticket.routes';
import sosRoutes from './routes/sos.routes';
import adminRoutes from './routes/admin.routes';

import { setupSocketHandlers } from './services/socket.service';
import { errorHandler } from './middleware/error.middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { startLocalSimulation } from './services/local-sim.service';

const app = express();
const httpServer = createServer(app);

// Socket.io
const io = new SocketServer(httpServer, {
  cors: { origin: "*", methods: ['GET', 'POST'] }
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: { error: 'Too many requests' }
});
app.use('/api', globalLimiter);

// Health Check
app.get('/health', async (_req, res) => {
  const [db, redis] = await Promise.all([dbHealth(), redisHealth()]);
  res.status(db && redis ? 200 : 503).json({
    status: db && redis ? 'healthy' : 'degraded',
    services: { database: db ? 'up' : 'down', redis: redis ? 'up' : 'down' }
  });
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

// Root
app.get('/', (req, res) => {
    res.send('<h1>Haryana Roadways Modular API V2</h1>');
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
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
      // Start local simulation with io instance
      startLocalSimulation(io);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
};

start();
