import { Router, Response } from 'express';
import { AuthRequest, adminMiddleware } from '../middleware/auth.middleware';
import { dbService } from '../services/db.service';
import { get, set } from '../services/redis.service';

const router = Router();

// GET All Buses (With Redis Cache-Aside)
router.get('/', async (_req, res: Response) => {
  const CACHE_KEY = 'cache:buses';
  try {
    const cached = await get(CACHE_KEY);
    if (cached) {
      return res.json(JSON.parse(cached));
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
      type: b.type || 'Ordinary'
    }));

    // Fresh cache
    await set(CACHE_KEY, JSON.stringify(formattedBuses), 60); 
    res.json(formattedBuses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch buses' });
  }
});

// Admin endpoint for simulation health
router.get('/sim-health', async (_req, res: Response) => {
    try {
        const { getSimulatedBuses } = await import('../services/local-sim.service');
        const simulated = getSimulatedBuses();
        res.json({ simulatedCount: simulated.length, active: simulated.length > 0 });
    } catch (err) {
        res.status(500).json({ error: 'Failed check' });
    }
});

// GET Live Bus Locations
router.get('/live', async (_req, res: Response) => {
  try {
    const { hGetAll: redisHGetAll } = await import('../services/redis.service');
    const locations = await redisHGetAll('bus_locations');
    const formatted = Object.values(locations).map(l => JSON.parse(l));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch live locations' });
  }
});

// ADD Bus
router.post('/', adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await dbService.addBus(req.body);
    res.json({ success: true, message: 'Bus added successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add bus' });
  }
});

// DELETE Bus
router.delete('/:id', adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const busId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await dbService.deleteBus(busId);
    res.json({ success: true, message: 'Bus deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bus' });
  }
});

export default router;
