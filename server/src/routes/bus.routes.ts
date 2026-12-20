import { Router, Request, Response } from 'express';
import { AuthRequest, authMiddleware, adminMiddleware, logAdminAction } from '../middleware/auth.middleware';
import { dbService, query } from '../services/db.service';
import { get, set, hGetAll } from '../services/redis.service';

const router = Router();

// GET All Buses (With Redis Cache-Aside)
router.get('/', async (_req: Request, res: Response) => {
  const CACHE_KEY = 'cache:buses';
  try {
    const cached = await get(CACHE_KEY);
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }

    const buses = await dbService.getBuses();
    const formattedBuses = buses.map((b: any) => ({
      id: b.id,
      busNo: b.busNo || b.bus_no,
      gpsId: b.gpsId || b.gps_id,
      from: b.source,
      to: b.destination,
      via: b.via,
      time: b.departureTime || b.departure_time,
      depot: b.depot,
      status: b.status,
      type: b.type || 'Ordinary',
    }));

    // Fresh cache for 60 seconds
    await set(CACHE_KEY, JSON.stringify(formattedBuses), 60);
    res.json(formattedBuses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch buses' });
  }
});

// Admin endpoint for simulation / tracker health
router.get('/sim-health', async (_req: Request, res: Response) => {
  try {
    const { getSimulatedBuses } = await import('../services/local-sim.service');
    const simulated = getSimulatedBuses();
    res.json({ simulatedCount: simulated.length, active: simulated.length > 0 });
  } catch (err) {
    res.status(500).json({ error: 'Failed check' });
  }
});

// POST /api/buses/ingest/ais140 (Direct AIS-140 Telemetry Ingestion Endpoint for State GPS Feed)
router.post('/ingest/ais140', async (req: Request, res: Response) => {
  try {
    const rawData = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const { processRawGpsMessage } = await import('../workers/ingestion.worker');
    const success = await processRawGpsMessage(rawData);
    if (!success) {
      res.status(400).json({ status: 'DROPPED', reason: 'Invalid, stale, or out-of-bounds AIS-140 packet' });
      return;
    }
    res.status(200).json({ status: 'INGESTED' });
  } catch (err: any) {
    res.status(500).json({ error: 'Ingestion pipeline error' });
  }
});

// GET Live Bus Locations (With Route & Stop Filter for 2G/3G HTTP polling fallback)
router.get('/live', async (req: Request, res: Response) => {
  try {
    const { routeId, stopId } = req.query;

    // Check Redis live state cache
    const locations = await hGetAll('bus_locations');
    let formatted = Object.values(locations).map((l) => JSON.parse(l));

    if (formatted.length === 0) {
      // Fallback: Query latest live states from Postgres
      const rows = await query<any>(
        `SELECT bus_id as id, route_id as "routeId", lat, lng, speed, heading, eta_minutes as eta, next_stop as "nextStop", state as status, last_ping as timestamp
         FROM bus_live_state
         WHERE last_ping > NOW() - INTERVAL '5 minutes'
         ORDER BY last_ping DESC`
      );
      formatted = rows;
    }

    if (routeId) {
      formatted = formatted.filter((b: any) => b.routeId === routeId || b.id === routeId || b.busNo === routeId);
    }

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch live locations' });
  }
});

// ADD Bus (Protected: Admin Only)
router.post('/', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { busNo, gpsId, from, to } = req.body;
    if (!busNo || !gpsId || !from || !to) {
      res.status(400).json({ error: 'busNo, gpsId, from, and to are required' });
      return;
    }

    await dbService.addBus(req.body);
    await logAdminAction(req, 'ADD_BUS', 'buses', { busNo, gpsId });
    res.status(201).json({ success: true, message: 'Bus added successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add bus' });
  }
});

// DELETE Bus (Protected: Admin Only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const busId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await dbService.deleteBus(busId);
    await logAdminAction(req, 'DELETE_BUS', 'buses', { busId });
    res.json({ success: true, message: 'Bus deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bus' });
  }
});

export default router;
