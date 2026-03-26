// src/routes/notification.routes.ts
import { Router, Request, Response } from 'express';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { query } from '../services/db.service';

const router = Router();
router.get('/', async (_req: Request, res: Response) => {
  const rows = await query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20');
  res.json(rows);
});
router.post('/', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  const { title, body, type } = req.body;
  const result = await query(
    'INSERT INTO notifications (title, body, type, created_by) VALUES ($1,$2,$3,$4) RETURNING *',
    [title, body, type ?? 'info', req.user?.id]
  );
  res.status(201).json(result[0]);
});
export default router;


// src/routes/faq.routes.ts is below — create as separate file
