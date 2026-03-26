// src/routes/auth.routes.ts
import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import Joi from 'joi';
import { query } from '../services/db.service';
import { set, get, del } from '../services/redis.service';

const router = Router();

// In production: replace with real Twilio OTP
const generateOtp = (): string =>
  process.env.NODE_ENV === 'production'
    ? Math.floor(100000 + Math.random() * 900000).toString()
    : '123456'; // demo OTP for development

// Strip everything except digits so +91xxxxxxxxxx and xxxxxxxxxx map to the same key
const normalizePhone = (phone: string): string => phone.replace(/\D/g, '');

const issueTokens = (payload: object) => {
  const secret = process.env.JWT_SECRET || 'hr_dev_jwt_secret_fallback_2026';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || 'hr_dev_refresh_secret_fallback_2026';

  const access = jwt.sign(payload, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '15m') as any,
  });

  const refresh = jwt.sign(payload, refreshSecret, {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as any,
  });

  return { access, refresh };
};


// ── POST /api/auth/send-otp ───────────────────────────────────────────────────
router.post('/send-otp', async (req: Request, res: Response) => {
  const schema = Joi.object({
    phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).required(),
    isAdmin: Joi.boolean().default(false),
    employeeId: Joi.string().optional(),
  });

  const { error, value } = schema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  if (value.isAdmin && !value.employeeId) {
    res.status(400).json({ error: 'Employee ID is required for admin login' });
    return;
  }

  const otp = generateOtp();
  const key = `otp:${normalizePhone(value.phone)}`;
  // Store OTP in Redis/fallback with 5-minute TTL
  await set(key, JSON.stringify({ otp, ...value }), 300);

  // In production: send via Twilio
  // await sendSms(value.phone, `Your HR Bus Tracker OTP is: ${otp}`);

  console.log(`[Auth] ✅ OTP for ${value.phone} (key: ${key}): ${otp}`);
  res.json({ message: 'OTP sent successfully', otp: process.env.NODE_ENV !== 'production' ? otp : undefined, expiresIn: 300 });
});

// ── POST /api/auth/verify-otp ─────────────────────────────────────────────────
router.post('/verify-otp', async (req: Request, res: Response) => {
  const schema = Joi.object({
    phone: Joi.string().required(),
    otp: Joi.string().length(6).required(),
    // Allow client to pass these through for dev-mode bypass
    isAdmin: Joi.boolean().optional(),
    employeeId: Joi.string().optional(),
  });

  const { error, value } = schema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  const DEV_OTP = '123456';
  const isDevMode = process.env.NODE_ENV !== 'production';
  const isDevBypass = isDevMode && value.otp === DEV_OTP;

  let otpData: { isAdmin?: boolean; employeeId?: string } = {};

  if (isDevBypass) {
    // ── Dev bypass: skip Redis entirely ────────────────────────────────────
    console.log(`[Auth] ⚡ Dev OTP bypass for ${value.phone}`);
    otpData = { isAdmin: value.isAdmin ?? false, employeeId: value.employeeId ?? null };
  } else {
    // ── Production path: validate against Redis/fallback store ─────────────
    const key = `otp:${normalizePhone(value.phone)}`;
    const cached = await get(key);
    if (!cached) {
      res.status(400).json({ error: 'OTP expired or not found. Please go back and request a new one.' });
      return;
    }
    otpData = JSON.parse(cached);
    if (otpData['otp' as any] !== value.otp) {
      res.status(400).json({ error: 'Invalid OTP' });
      return;
    }
    await del(key);
  }

  // Upsert user
  const users = await query<{
    id: string; phone: string; name: string; is_admin: boolean; employee_id: string;
  }>(
    `INSERT INTO users (phone, is_admin, employee_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (phone) DO UPDATE
       SET is_admin = EXCLUDED.is_admin,
           updated_at = NOW()
     RETURNING id, phone, name, is_admin, employee_id`,
    [value.phone, otpData.isAdmin ?? false, otpData.employeeId ?? null]
  );

  const user = users[0];
  const payload = { id: user.id, phone: user.phone, isAdmin: user.is_admin };
  const tokens = issueTokens(payload);

  res.json({
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      isAdmin: user.is_admin,
      employeeId: user.employee_id,
    },
    accessToken: tokens.access,
    refreshToken: tokens.refresh,
  });
});

// ── POST /api/auth/refresh ────────────────────────────────────────────────────
router.post('/refresh', (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET ?? ''
    ) as { id: string; phone: string; isAdmin: boolean };

    const payload = { id: decoded.id, phone: decoded.phone, isAdmin: decoded.isAdmin };
    const tokens = issueTokens(payload);
    res.json({ accessToken: tokens.access, refreshToken: tokens.refresh });
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

export default router;
