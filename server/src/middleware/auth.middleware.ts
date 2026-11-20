// src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../services/db.service';

export type UserRole = 'passenger' | 'depot_staff' | 'depot_admin' | 'state_admin';

export interface AuthUser {
  id: string;
  phone: string;
  role: UserRole;
  depotId?: string;
  employeeId?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET environment variable is missing in production!');
    }
    return 'hr_tracker_local_dev_jwt_secret_must_be_32_chars_min!';
  }
  return secret;
};

export const getJwtRefreshSecret = (): string => {
  const refreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!refreshSecret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_REFRESH_SECRET environment variable is missing in production!');
    }
    return 'hr_tracker_local_dev_refresh_jwt_secret_32_chars_min!';
  }
  return refreshSecret;
};

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. No token provided.' });
    return;
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthUser;
    req.user = decoded;
    next();
  } catch (err: any) {
    res.status(401).json({ error: 'Invalid or expired access token' });
  }
};

/**
 * Enforce RBAC: user must have one of the required roles
 */
export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}`,
      });
      return;
    }

    next();
  };
};

// Convenience role helpers
export const adminMiddleware = requireRole(['depot_admin', 'state_admin']);
export const staffMiddleware = requireRole(['depot_staff', 'depot_admin', 'state_admin']);
export const stateAdminMiddleware = requireRole(['state_admin']);

/**
 * Audit log admin mutations for CERT-In compliance
 */
export const logAdminAction = async (
  req: AuthRequest,
  action: string,
  resource: string,
  details: Record<string, any> = {}
): Promise<void> => {
  try {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.ip || '127.0.0.1';
    await query(
      `INSERT INTO admin_audit_logs (user_id, actor_phone, actor_role, action, resource, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        req.user?.id || null,
        req.user?.phone || 'anonymous',
        req.user?.role || 'passenger',
        action,
        resource,
        JSON.stringify(details),
        ip,
      ]
    );
  } catch (err) {
    console.error('[AuditLog] Failed to record admin action:', err);
  }
};
