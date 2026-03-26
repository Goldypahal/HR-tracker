import { Router, Response } from 'express';
import pool from '../services/db.service';

const router = Router();

router.post('/', async (req, res: Response) => {
    try {
        const { user_id, source, destination, fare_amount } = req.body;
        const qr_signature = Buffer.from(`${user_id}-${source}-${destination}-${Date.now()}`).toString('base64');

        const result = await pool.query(
            `INSERT INTO tickets (user_id, source, destination, fare_amount, qr_signature) 
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [user_id, source, destination, fare_amount, qr_signature]
        );

        res.json({ success: true, ticket: result.rows[0] });
    } catch (err) {
        console.error('Ticketing Error:', err);
        res.status(500).json({ error: 'Failed to generate ticket' });
    }
});

router.get('/:user_id', async (req, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tickets WHERE user_id = $1 ORDER BY purchase_date DESC',
            [req.params.user_id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch tickets' });
    }
});

export default router;
