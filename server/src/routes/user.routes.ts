// src/routes/user.routes.ts
import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth.middleware';
import { query } from '../services/db.service';

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/me', async (req: AuthRequest, res: Response) => {
  const users = await query<{
    id: string;
    phone: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
  }>(
    'SELECT id, phone, name, email, role, created_at FROM users WHERE id=$1',
    [req.user?.id]
  );

  if (!users.length) {
    res.status(404).json({ error: 'User profile not found' });
    return;
  }

  const user = users[0];
  const isAdmin = user.role === 'state_admin' || user.role === 'depot_admin';
  res.json({
    ...user,
    isAdmin,
    employeeId: req.user?.employeeId,
    depotId: req.user?.depotId,
  });
});

router.put('/me', async (req: AuthRequest, res: Response) => {
  const { name, email } = req.body;
  const result = await query(
    'UPDATE users SET name=$1, email=$2, updated_at=NOW() WHERE id=$3 RETURNING id, phone, name, email, role',
    [name, email ?? null, req.user?.id]
  );
  if (!result.length) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(result[0]);
});

router.delete('/me', async (req: AuthRequest, res: Response) => {
  // DPDP Act compliance: Right to be forgotten
  await query('DELETE FROM recent_routes WHERE user_id=$1', [req.user?.id]);
  await query('DELETE FROM users WHERE id=$1', [req.user?.id]);
  res.status(204).send();
});

router.get('/recent-routes', async (req: AuthRequest, res: Response) => {
  const rows = await query(
    `SELECT DISTINCT ON (from_city, to_city) from_city, to_city, searched_at
     FROM recent_routes WHERE user_id=$1
     ORDER BY from_city, to_city, searched_at DESC LIMIT 10`,
    [req.user?.id]
  );
  res.json(rows);
});

router.post('/recent-routes', async (req: AuthRequest, res: Response) => {
  const { fromCity, toCity } = req.body;
  if (!fromCity || !toCity) {
    res.status(400).json({ error: 'fromCity and toCity required' });
    return;
  }
  await query(
    'INSERT INTO recent_routes (user_id, from_city, to_city) VALUES ($1,$2,$3)',
    [req.user?.id, fromCity, toCity]
  );
  res.status(201).json({ message: 'Saved' });
});

export default router;
