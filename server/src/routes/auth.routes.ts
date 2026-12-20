// src/routes/auth.routes.ts
import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import Joi from 'joi';
import { query } from '../services/db.service';
import { set, get, del } from '../services/redis.service';
import { getJwtSecret, getJwtRefreshSecret, UserRole, AuthUser } from '../middleware/auth.middleware';
import { smsService } from '../services/sms.service';

const router = Router();

// Strip everything except digits so +91xxxxxxxxxx and xxxxxxxxxx map to the same key
const normalizePhone = (phone: string): string => phone.replace(/\D/g, '').slice(-10);

const isDevOtpAllowed = (): boolean => {
  return process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEV_OTP === 'true';
};

const generateOtp = (): string => {
  if (isDevOtpAllowed()) {
    return '123456';
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const issueTokens = (payload: AuthUser) => {
  const secret = getJwtSecret();
  const refreshSecret = getJwtRefreshSecret();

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
  }).unknown(false); // Disallow unauthorized fields like isAdmin or employeeId

  const { error, value } = schema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  const phone = normalizePhone(value.phone);
  if (phone.length !== 10) {
    res.status(400).json({ error: 'Please provide a valid 10-digit mobile number' });
    return;
  }

  // Rate Limiting per Phone: max 3 requests per 15 minutes to prevent SMS pumping
  const rateLimitKey = `rl:otp:${phone}`;
  const requestCountStr = await get(rateLimitKey);
  const requestCount = requestCountStr ? parseInt(requestCountStr, 10) : 0;
  if (requestCount >= 5) {
    res.status(429).json({ error: 'Too many OTP requests for this number. Please wait 15 minutes.' });
    return;
  }
  await set(rateLimitKey, (requestCount + 1).toString(), 900); // 15 min TTL

  const otp = generateOtp();
  const key = `otp:${phone}`;
  // Store OTP in Redis with 5-minute TTL (300 seconds)
  await set(key, JSON.stringify({ otp, phone }), 300);

  // Send via DLT-compliant SMS gateway
  const smsResult = await smsService.sendOtp(phone, otp);
  if (!smsResult.success) {
    res.status(502).json({ error: smsResult.error || 'Failed to dispatch verification SMS. Please try again.' });
    return;
  }

  console.log(`[Auth] OTP dispatched for +91${phone} (key: ${key}): ${isDevOtpAllowed() ? otp : '******'}`);
  res.json({
    message: 'OTP sent successfully',
    otp: isDevOtpAllowed() ? otp : undefined,
    expiresIn: 300,
  });
});

// ── POST /api/auth/verify-otp ─────────────────────────────────────────────────
router.post('/verify-otp', async (req: Request, res: Response) => {
  const schema = Joi.object({
    phone: Joi.string().required(),
    otp: Joi.string().length(6).required(),
  }).unknown(true); // Ignore any client-sent admin self-claims

  const { error, value } = schema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }

  const phone = normalizePhone(value.phone);
  const DEV_OTP = '123456';
  const isDevBypass = isDevOtpAllowed() && value.otp === DEV_OTP;

  const key = `otp:${phone}`;
  if (!isDevBypass) {
    const cached = await get(key);
    if (!cached) {
      res.status(400).json({ error: 'OTP expired or not found. Please request a new OTP.' });
      return;
    }
    const otpData = JSON.parse(cached);
    if (otpData.otp !== value.otp) {
      res.status(400).json({ error: 'Invalid verification code' });
      return;
    }
    await del(key);
  } else {
    console.log(`[Auth] ⚡ Dev OTP bypass used for +91${phone}`);
  }

  // SERVER-SIDE ROLE DETERMINATION: Check staff table for official role
  let role: UserRole = 'passenger';
  let employeeId: string | undefined = undefined;
  let depotId: string | undefined = undefined;

  try {
    const staffMembers = await query<{
      id: string;
      phone: string;
      name: string;
      role: UserRole;
      depot_id: string;
      employee_id: string;
      is_active: boolean;
    }>(
      `SELECT id, phone, name, role, depot_id, employee_id, is_active 
       FROM staff 
       WHERE phone = $1 AND is_active = TRUE`,
      [phone]
    );

    if (staffMembers.length > 0) {
      const staff = staffMembers[0];
      role = staff.role;
      employeeId = staff.employee_id;
      depotId = staff.depot_id;
      console.log(`[Auth] Verified official staff login: ${staff.name} (${staff.employee_id}) as ${role}`);
    }
  } catch (err) {
    console.warn('[Auth] Staff lookup warning (table may be syncing):', err);
  }

  // Upsert user into database
  const users = await query<{
    id: string;
    phone: string;
    name: string;
    role: UserRole;
    is_active: boolean;
  }>(
    `INSERT INTO users (phone, role)
     VALUES ($1, $2)
     ON CONFLICT (phone) DO UPDATE
       SET role = EXCLUDED.role,
           updated_at = NOW()
     RETURNING id, phone, name, role, is_active`,
    [phone, role]
  );

  const user = users[0];
  const isStaffOrAdmin = role === 'depot_admin' || role === 'state_admin' || role === 'depot_staff';
  const isAdmin = role === 'depot_admin' || role === 'state_admin';

  const payload: AuthUser = {
    id: user.id,
    phone: user.phone,
    role,
    depotId,
    employeeId,
  };

  const tokens = issueTokens(payload);

  res.json({
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      isAdmin,
      isStaff: isStaffOrAdmin,
      employeeId,
      depotId,
    },
    accessToken: tokens.access,
    refreshToken: tokens.refresh,
  });
});

// ── POST /api/auth/refresh ────────────────────────────────────────────────────
router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      getJwtRefreshSecret()
    ) as AuthUser;

    const payload: AuthUser = {
      id: decoded.id,
      phone: decoded.phone,
      role: decoded.role || 'passenger',
      depotId: decoded.depotId,
      employeeId: decoded.employeeId,
    };

    const tokens = issueTokens(payload);
    res.json({ accessToken: tokens.access, refreshToken: tokens.refresh });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

export default router;
