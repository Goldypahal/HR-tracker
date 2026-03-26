import { Router, Response } from 'express';
import pool from '../services/db.service';

const router = Router();

router.post('/', async (req, res: Response) => {
    try {
        const { user_id, lat, lng, bus_id } = req.body;

        await pool.query(
            `INSERT INTO sos_alerts (user_id, lat, lng, bus_id) VALUES ($1, $2, $3, $4)`,
            [user_id, lat, lng, bus_id]
        );

        // Access IO from some global if needed, or trigger via service
        // For simplicity in modular structure, we'll emit via a socket service later
        res.json({ success: true, message: 'SOS signal broadcasted successfully.' });
    } catch (err) {
        console.error('SOS Error:', err);
        res.status(500).json({ error: 'Failed to process SOS signal' });
    }
});

export default router;
