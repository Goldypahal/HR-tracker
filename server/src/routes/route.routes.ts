import { Router, Request, Response } from 'express';
import pool, { query } from '../services/db.service';
import { get, set } from '../services/redis.service';

const router = Router();

// HARYANA KEY CITIES COORD CACHE
const DEFAULT_CITY_COORDS: Record<string, [number, number]> = {
  DELHI: [28.6139, 77.209],
  GURGAON: [28.4595, 77.0266],
  GURUGRAM: [28.4595, 77.0266],
  FARIDABAD: [28.4089, 77.3178],
  SONIPAT: [28.995, 77.0151],
  PANIPAT: [29.3909, 76.9635],
  KARNAL: [29.6857, 76.9907],
  KURUKSHETRA: [29.9691, 76.8783],
  AMBALA: [30.3782, 76.7767],
  CHANDIGARH: [30.7333, 76.7794],
  PANCHKULA: [30.6942, 76.8606],
  ROHTAK: [28.8955, 76.6066],
  HISAR: [29.1492, 75.7217],
  BHIWANI: [28.7907, 76.1322],
  SIRSA: [29.5334, 75.0177],
  FATEHABAD: [29.5122, 75.452],
  JIND: [29.3176, 76.3174],
  KAITHAL: [29.8035, 76.3996],
  REWARI: [28.1833, 76.6167],
  PALWAL: [28.1447, 77.3323],
  NUH: [28.1069, 77.0135],
  CHARKHI_DADRI: [28.5921, 76.2653],
  MAHENDRAGARH: [28.2789, 76.1481],
  JHAJJAR: [28.6063, 76.6565],
  YAMUNANAGAR: [30.129, 77.2674],
  BAHADURGARH: [28.6925, 76.924],
};

// MASTER DATA (Locations, Stops & Coordinates with CDN/Redis Cache)
router.get('/master-data', async (_req: Request, res: Response) => {
  const CACHE_KEY = 'cache:routes:master-data';
  try {
    const cached = await get(CACHE_KEY);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=86400'); // 24-hr HTTP cache
      res.json(JSON.parse(cached));
      return;
    }

    // Query distinct sources and destinations from bus_schedule
    const locationsResult = await query<{ location: string }>(
      `SELECT DISTINCT source as location FROM bus_schedule
       UNION
       SELECT DISTINCT destination as location FROM bus_schedule
       ORDER BY location ASC LIMIT 500`
    );

    const locations = locationsResult.length > 0
      ? locationsResult.map((r) => r.location.trim()).filter(Boolean)
      : Object.keys(DEFAULT_CITY_COORDS);

    const payload = {
      locations,
      cityCoords: DEFAULT_CITY_COORDS,
      version: '1.0.0',
    };

    // Cache in Redis for 24 hours
    await set(CACHE_KEY, JSON.stringify(payload), 86400);

    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json(payload);
  } catch (err) {
    res.json({
      locations: Object.keys(DEFAULT_CITY_COORDS),
      cityCoords: DEFAULT_CITY_COORDS,
      version: 'fallback',
    });
  }
});

// FARE CALCULATOR
router.get('/fare', async (req: Request, res: Response) => {
  try {
    const { source, destination } = req.query;
    if (!source || !destination) {
      res.status(400).json({ error: 'Source and destination required' });
      return;
    }

    const generateConsistentFare = (s: string, d: string) => {
      const combined = s + d;
      let hash = 0;
      for (let i = 0; i < combined.length; i++) {
        hash = combined.charCodeAt(i) + ((hash << 5) - hash);
      }
      return 30 + Math.abs(hash % 200);
    };

    const fare = generateConsistentFare(source as string, destination as string);
    res.json({ source, destination, fare_amount: fare, currency: 'INR' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate fare' });
  }
});

// TRIP PLANNER
router.get('/planner', async (req: Request, res: Response) => {
  try {
    const { source, destination } = req.query;
    if (!source || !destination) {
      res.status(400).json({ error: 'Source and destination required' });
      return;
    }

    const srcStr = (source as string).toUpperCase().trim();
    const destStr = (destination as string).toUpperCase().trim();
    const searchPattern = `%${srcStr}%${destStr}%`;

    const directResult = await pool.query(
      `SELECT id, source, destination, via, departure_time, operator, service_type, 'Direct' as type
       FROM bus_schedule
       WHERE (source || ' ' || COALESCE(via, '') || ' ' || destination) ILIKE $1
       ORDER BY departure_time ASC LIMIT 15`,
      [searchPattern]
    );

    res.json({ directRoutes: directResult.rows, connectingRoutes: [] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to plan route' });
  }
});

export default router;
