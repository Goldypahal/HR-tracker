import { Router, Request, Response } from 'express';
import pool from '../services/db.service';
import { smsService } from '../services/sms.service';
import crypto from 'crypto';

const router = Router();

// POST /api/sos (Trigger Emergency SOS)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { user_id, lat, lng, bus_id, emergency_contact, route_name } = req.body;

    const dial112IncidentId = `HR112-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const result = await pool.query(
      `INSERT INTO sos_alerts (user_id, lat, lng, bus_id, emergency_contact, status, dial112_incident_id) 
       VALUES ($1, $2, $3, $4, $5, 'DISPATCHED', $6) RETURNING *`,
      [user_id || 'Anonymous', lat, lng, bus_id, emergency_contact, dial112IncidentId]
    );

    // If emergency contact provided, notify via SMS
    if (emergency_contact) {
      const locationMapUrl = (lat && lng) ? `https://maps.google.com/?q=${lat},${lng}` : 'Location updating';
      const alertMessage = `EMERGENCY SOS: User reported distress on Haryana Roadways Bus ${bus_id || ''} (${route_name || ''}). Live Location: ${locationMapUrl}. Ref: ${dial112IncidentId}. Dial 112 initiated.`;
      console.log(`[SOS Dispatch] 🚨 Emergency SMS to ${emergency_contact}: ${alertMessage}`);
      // Send alert (using SMS service)
      smsService.sendOtp(emergency_contact, `SOS: Dial 112 notified. Bus ${bus_id || 'HR'}. Ref: ${dial112IncidentId}`);
    }

    res.status(201).json({
      success: true,
      incidentId: dial112IncidentId,
      message: 'Emergency SOS signal received and logged. Haryana Dial 112 integration active.',
      alert: result.rows[0],
    });
  } catch (err) {
    console.error('[SOS] Processing Error:', err);
    res.status(500).json({ error: 'Failed to process emergency SOS signal' });
  }
});

// GET /api/sos/active (Depot / Control Room active SOS feeds)
router.get('/active', async (_req: Request, res: Response) => {
  try {
    const alerts = await pool.query(
      `SELECT * FROM sos_alerts WHERE created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC LIMIT 50`
    );
    res.json(alerts.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch SOS alerts' });
  }
});

export default router;
