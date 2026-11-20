// src/routes/notification.routes.ts
import { Router, Request, Response } from 'express';
import { authMiddleware, staffMiddleware, AuthRequest, logAdminAction } from '../middleware/auth.middleware';
import { query } from '../services/db.service';

const router = Router();

// GET Public/Targeted Notifications
router.get('/', async (_req: Request, res: Response) => {
  try {
    const rows = await query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// POST Notifications (Staff / Admin only)
router.post('/', authMiddleware, staffMiddleware, async (req: AuthRequest, res: Response) => {
  const { title, body, type, routeId, targetRole } = req.body;
  if (!title || !body) {
    res.status(400).json({ error: 'Title and body are required' });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO notifications (title, body, type, route_id, target_role, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, body, type ?? 'info', routeId || null, targetRole || 'all', req.user?.id]
    );

    await logAdminAction(req, 'DISPATCH_NOTIFICATION', 'notifications', { title, type, routeId });
    res.status(201).json(result[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

export default router;
