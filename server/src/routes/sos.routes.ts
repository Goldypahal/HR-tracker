import { Router, Request, Response } from 'express';
import pool from '../services/db.service';
import { smsService } from '../services/sms.service';
import { get, set } from '../services/redis.service';
import { authMiddleware, staffMiddleware, AuthRequest } from '../middleware/auth.middleware';
import crypto from 'crypto';

const router = Router();

// POST /api/sos (Trigger Emergency SOS - Protected against SMS abuse)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { user_id, lat, lng, bus_id, emergency_contact, route_name } = req.body;

    // Rate Limiting per IP to prevent spamming
    const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.ip || '127.0.0.1';
    const ipRateKey = `rl:sos:ip:${clientIp}`;
    const ipCount = parseInt((await get(ipRateKey)) || '0', 10);
    if (ipCount >= 5) {
      res.status(429).json({ error: 'Too many SOS requests triggered from this network.' });
      return;
    }
    await set(ipRateKey, (ipCount + 1).toString(), 900); // 15 min TTL

    const dial112IncidentId = `HR112-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    // Clean and validate emergency contact if provided
    let cleanContact: string | undefined = undefined;
    if (emergency_contact) {
      const digits = emergency_contact.replace(/\D/g, '').slice(-10);
      if (digits.length === 10) {
        cleanContact = digits;

        // Rate limit SMS to the same emergency contact (max 3 per 15 mins)
        const contactRateKey = `rl:sos:contact:${cleanContact}`;
        const contactCount = parseInt((await get(contactRateKey)) || '0', 10);
        if (contactCount < 3) {
          await set(contactRateKey, (contactCount + 1).toString(), 900);
          const locationMapUrl = (lat && lng) ? `https://maps.google.com/?q=${lat},${lng}` : 'Updating';
          const alertMessage = `EMERGENCY ALERT: Distress reported on HR Bus ${bus_id || 'Active'} (${route_name || ''}). Live Location: ${locationMapUrl}. Ref: ${dial112IncidentId}.`;
          await smsService.sendEmergencyAlert(cleanContact, alertMessage);
        }
      }
    }

    const result = await pool.query(
      `INSERT INTO sos_alerts (user_id, lat, lng, bus_id, emergency_contact, status, dial112_incident_id) 
       VALUES ($1, $2, $3, $4, $5, 'DISPATCHED', $6) RETURNING *`,
      [user_id || 'Anonymous', lat, lng, bus_id, cleanContact || null, dial112IncidentId]
    );

    res.status(201).json({
      success: true,
      incidentId: dial112IncidentId,
      message: 'Emergency SOS signal received and logged. Haryana Dial 112 protocol triggered.',
      alert: result.rows[0],
    });
  } catch (err) {
    console.error('[SOS] Processing Error:', err);
    res.status(500).json({ error: 'Failed to process emergency SOS signal' });
  }
});

// GET /api/sos/active (Depot / Control Room active SOS feeds - PROTECTED: Staff & Admin Only)
router.get('/active', authMiddleware, staffMiddleware, async (_req: AuthRequest, res: Response) => {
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
