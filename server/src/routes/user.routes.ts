// src/routes/user.routes.ts
import { Router, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { query } from '../services/db.service';

const router = Router();

router.get('/me', async (req: AuthRequest, res: Response) => {
  const users = await query(
    'SELECT id, phone, name, email, is_admin, employee_id, created_at FROM users WHERE id=$1',
    [req.user?.id]
  );
  if (!users.length) { res.status(404).json({ error: 'User not found' }); return; }
  res.json(users[0]);
});

router.put('/me', async (req: AuthRequest, res: Response) => {
  const { name, email } = req.body;
  const result = await query(
    'UPDATE users SET name=$1, email=$2, updated_at=NOW() WHERE id=$3 RETURNING id, phone, name, email, is_admin',
    [name, email ?? null, req.user?.id]
  );
  res.json(result[0]);
});

router.delete('/me', async (req: AuthRequest, res: Response) => {
  await query('DELETE FROM users WHERE id=$1', [req.user?.id]);
  res.status(204).send();
});

router.get('/recent-routes', async (req: AuthRequest, res: Response) => {
  const rows = await query(
    `SELECT DISTINCT ON (from_city, to_city) *
     FROM recent_routes WHERE user_id=$1
     ORDER BY from_city, to_city, searched_at DESC LIMIT 10`,
    [req.user?.id]
  );
  res.json(rows);
});

router.post('/recent-routes', async (req: AuthRequest, res: Response) => {
  const { fromCity, toCity } = req.body;
  if (!fromCity || !toCity) { res.status(400).json({ error: 'fromCity and toCity required' }); return; }
  await query(
    'INSERT INTO recent_routes (user_id, from_city, to_city) VALUES ($1,$2,$3)',
    [req.user?.id, fromCity, toCity]
  );
  res.status(201).json({ message: 'Saved' });
});

export default router;
