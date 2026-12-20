import { Router, Request, Response } from 'express';
import pool from '../services/db.service';
import { authMiddleware, adminMiddleware, AuthRequest, logAdminAction } from '../middleware/auth.middleware';

const router = Router();

// GET Bus Schedule (Public search)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { source, destination } = req.query;
    let queryStr = 'SELECT * FROM bus_schedule';
    const params: any[] = [];

    if (source || destination) {
      queryStr += ' WHERE';
      if (source) {
        queryStr += ' source ILIKE $1';
        params.push(`%${source}%`);
      }
      if (destination) {
        if (source) queryStr += ' AND';
        queryStr += ` destination ILIKE $${params.length + 1}`;
        params.push(`%${destination}%`);
      }
    }

    queryStr += ' ORDER BY departure_time ASC LIMIT 100';

    const result = await pool.query(queryStr, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
});

// POST New Bus Schedule entry (PROTECTED: Staff / Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  const { source, destination, via, departure_time, operator, service_type, bus_number, gps_id } = req.body;
  if (!source || !destination || !departure_time) {
    res.status(400).json({ error: 'source, destination, and departure_time are required' });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, bus_number, gps_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [source, destination, via || '', departure_time, operator || 'Haryana Roadways', service_type || 'Ordinary', bus_number || null, gps_id || null]
    );

    await logAdminAction(req, 'CREATE_SCHEDULE_ENTRY', 'bus_schedule', { source, destination, departure_time, bus_number });
    res.status(201).json({ success: true, message: 'Schedule entry created', schedule: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create schedule entry' });
  }
});

// GET Distinct Depots
router.get('/depots', async (_req: Request, res: Response) => {
  const { get: redisGet, set: redisSet } = await import('../services/redis.service');
  const CACHE_KEY = 'cache:depots';
  try {
    const cached = await redisGet(CACHE_KEY);
    if (cached) return res.json(JSON.parse(cached));

    const result = await pool.query(
      `SELECT DISTINCT depot_name FROM bus_schedule WHERE depot_name IS NOT NULL AND depot_name != '' ORDER BY depot_name ASC`
    );
    const depots = result.rows.map((r: any) => r.depot_name);
    await redisSet(CACHE_KEY, JSON.stringify(depots), 86400); // 24-hr cache
    res.json(depots);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch depots' });
  }
});

export default router;
