import { Router, Response } from 'express';
import crypto from 'crypto';
import pool from '../services/db.service';
import { authMiddleware, staffMiddleware, AuthRequest, logAdminAction } from '../middleware/auth.middleware';

const router = Router();

// POST /api/tickets (Book ticket - Authenticated)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { source, destination, fare_amount } = req.body;
    if (!source || !destination || !fare_amount) {
      res.status(400).json({ error: 'source, destination, and fare_amount are required' });
      return;
    }

    const userId = req.user!.id;
    const phone = req.user!.phone;
    const timestamp = Date.now();
    
    // Cryptographically signed ticket payload for QR code
    const ticketPayload = `${userId}:${phone}:${source}:${destination}:${fare_amount}:${timestamp}`;
    const qrSignature = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'hr_tracker_ticket_secret')
      .update(ticketPayload)
      .digest('hex');

    const result = await pool.query(
      `INSERT INTO tickets (user_id, source, destination, fare_amount, qr_signature, status) 
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE') RETURNING *`,
      [userId, source, destination, fare_amount, qrSignature]
    );

    res.status(201).json({ success: true, ticket: result.rows[0] });
  } catch (err) {
    console.error('[Ticket] Ticketing Error:', err);
    res.status(500).json({ error: 'Failed to generate ticket' });
  }
});

// GET /api/tickets/:user_id (View tickets - Users can only view their own)
router.get('/:user_id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const requestedUserId = req.params.user_id;
    const isStaff = req.user?.role !== 'passenger';
    const isOwner = req.user?.id === requestedUserId || req.user?.phone === requestedUserId;

    if (!isOwner && !isStaff) {
      res.status(403).json({ error: 'Unauthorized: You can only view your own tickets' });
      return;
    }

    const result = await pool.query(
      'SELECT * FROM tickets WHERE user_id = $1 ORDER BY purchase_date DESC',
      [requestedUserId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// POST /api/tickets/:id/validate (Conductor / Staff validator)
router.post('/:id/validate', authMiddleware, staffMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const ticketId = parseInt(idParam, 10);
    const result = await pool.query(
      `UPDATE tickets SET status = 'USED' WHERE id = $1 AND status = 'ACTIVE' RETURNING *`,
      [ticketId]
    );

    if (result.rowCount === 0) {
      res.status(400).json({ error: 'Ticket is already used, expired, or invalid' });
      return;
    }

    await logAdminAction(req, 'VALIDATE_TICKET', 'tickets', { ticketId });
    res.json({ success: true, message: 'Ticket validated successfully', ticket: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to validate ticket' });
  }
});

export default router;
