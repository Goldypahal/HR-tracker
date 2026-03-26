import { Router, Response } from 'express';
import pool from '../services/db.service';

const router = Router();

// FARE CALCULATOR
router.get('/fare', async (req, res: Response) => {
    try {
        const { source, destination } = req.query;
        if (!source || !destination) {
            return res.status(400).json({ error: 'Source and destination required' });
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
        res.status(500).json({ error: 'Failed' });
    }
});

// TRIP PLANNER
router.get('/planner', async (req, res: Response) => {
    try {
        const { source, destination } = req.query;
        if (!source || !destination) {
            return res.status(400).json({ error: 'Source and destination required' });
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
        res.status(500).json({ error: 'Failed' });
    }
});

export default router;
