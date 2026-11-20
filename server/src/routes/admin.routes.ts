import { Router, Response } from 'express';
import multer from 'multer';
import pool, { query } from '../services/db.service';
import { parseRoadwaysPDF } from '../services/pdf.service';
import {
  authMiddleware,
  adminMiddleware,
  stateAdminMiddleware,
  AuthRequest,
  logAdminAction,
} from '../middleware/auth.middleware';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max
});

// Upload and Parse Roadways PDF Timetable
router.post(
  '/upload-pdf',
  authMiddleware,
  adminMiddleware,
  upload.single('file'),
  async (req: AuthRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No PDF file uploaded' });
      return;
    }

    try {
      const entries = await parseRoadwaysPDF(req.file.buffer);
      for (const entry of entries) {
        await pool.query(
          `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, sr_no) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            entry.source,
            entry.destination,
            entry.via,
            entry.departure_time,
            entry.operator,
            entry.service_type,
            entry.sr_no,
          ]
        );
      }

      await logAdminAction(req, 'UPLOAD_TIMETABLE_PDF', 'bus_schedule', {
        filename: req.file.originalname,
        entriesCount: entries.length,
      });

      res.json({
        success: true,
        message: `Imported ${entries.length} timetable schedules successfully.`,
        count: entries.length,
      });
    } catch (err: any) {
      console.error('[Admin] PDF Processing Error:', err);
      res.status(500).json({ error: 'Failed to parse and import timetable PDF' });
    }
  }
);

// Clear All Timetable Schedules (Protected: state_admin only)
router.delete(
  '/schedule/bulk/clear',
  authMiddleware,
  stateAdminMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      await pool.query('DELETE FROM bus_schedule');
      await logAdminAction(req, 'CLEAR_ALL_SCHEDULES', 'bus_schedule', { timestamp: new Date() });
      res.json({ success: true, message: 'All bus schedules cleared' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to clear schedules' });
    }
  }
);

// Staff Management (Protected: state_admin or depot_admin)
router.get('/staff', authMiddleware, adminMiddleware, async (_req: AuthRequest, res: Response) => {
  try {
    const staff = await query('SELECT id, phone, name, role, depot_id, employee_id, is_active, created_at FROM staff ORDER BY created_at DESC');
    res.json(staff);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch staff members' });
  }
});

router.post('/staff', authMiddleware, stateAdminMiddleware, async (req: AuthRequest, res: Response) => {
  const { phone, name, role, depotId, employeeId } = req.body;
  if (!phone || !name || !role || !employeeId) {
    res.status(400).json({ error: 'phone, name, role, and employeeId are required' });
    return;
  }

  try {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const result = await query(
      `INSERT INTO staff (phone, name, role, depot_id, employee_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (phone) DO UPDATE
         SET name = EXCLUDED.name,
             role = EXCLUDED.role,
             depot_id = EXCLUDED.depot_id,
             employee_id = EXCLUDED.employee_id,
             is_active = TRUE,
             updated_at = NOW()
       RETURNING id, phone, name, role, depot_id, employee_id, is_active`,
      [cleanPhone, name, role, depotId || null, employeeId]
    );

    await logAdminAction(req, 'ASSIGN_STAFF_ROLE', 'staff', { phone: cleanPhone, role, employeeId });
    res.status(201).json({ success: true, staff: result[0] });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to save staff member' });
  }
});

// Audit Logs Inspection (Protected: state_admin only)
router.get('/audit-logs', authMiddleware, stateAdminMiddleware, async (_req: AuthRequest, res: Response) => {
  try {
    const logs = await query('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT 100');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

export default router;
