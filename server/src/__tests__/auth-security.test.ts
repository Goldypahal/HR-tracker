import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { getJwtSecret, getJwtRefreshSecret, AuthUser } from '../middleware/auth.middleware';

describe('Auth Security and Token Verification Suite', () => {
  it('should generate valid JWT tokens with secure payload', () => {
    const payload: AuthUser = {
      id: 'usr-12345678-aaaa-bbbb-cccc-111122223333',
      phone: '9876543210',
      role: 'depot_admin',
      depotId: 'GURGAON_DEPOT',
      employeeId: 'HR-EMP-0042',
    };

    const token = jwt.sign(payload, getJwtSecret(), { expiresIn: '15m' });
    expect(token).toBeDefined();

    const decoded = jwt.verify(token, getJwtSecret()) as AuthUser;
    expect(decoded.id).toBe(payload.id);
    expect(decoded.phone).toBe(payload.phone);
    expect(decoded.role).toBe('depot_admin');
    expect(decoded.depotId).toBe('GURGAON_DEPOT');
  });

  it('should reject tokens with invalid secrets', () => {
    const payload = { id: 'usr-123', role: 'state_admin' };
    const forgedToken = jwt.sign(payload, 'wrong_forged_secret_key');

    expect(() => {
      jwt.verify(forgedToken, getJwtSecret());
    }).toThrow();
  });

  it('should reject expired tokens', () => {
    const payload = { id: 'usr-123', role: 'passenger' };
    // Create token that expired 1 second ago
    const expiredToken = jwt.sign(payload, getJwtSecret(), { expiresIn: '-1s' });

    expect(() => {
      jwt.verify(expiredToken, getJwtSecret());
    }).toThrow();
  });

  it('should support refresh token issuance and decoding', () => {
    const payload: AuthUser = {
      id: 'usr-999',
      phone: '9999988888',
      role: 'passenger',
    };

    const refreshToken = jwt.sign(payload, getJwtRefreshSecret(), { expiresIn: '30d' });
    const decoded = jwt.verify(refreshToken, getJwtRefreshSecret()) as AuthUser;

    expect(decoded.id).toBe(payload.id);
    expect(decoded.role).toBe('passenger');
  });
});
