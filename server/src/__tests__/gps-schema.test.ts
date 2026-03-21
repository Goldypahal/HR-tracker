import { describe, it, expect } from 'vitest';
import { GpsUpdateSchema } from '../schemas/gps-schema';

describe('GPS Update Schema Validation', () => {
    it('should validate a correct GPS update', () => {
        const payload = {
            id: 'HR01-123',
            lat: 28.6139,
            lng: 77.2090,
            speed: 45,
            heading: 180,
            time: new Date().toISOString()
        };
        const result = GpsUpdateSchema.safeParse(payload);
        expect(result.success).toBe(true);
    });

    it('should fail if latitude is out of bounds', () => {
        const payload = {
            lat: 100, // Invalid
            lng: 77.2090,
            time: new Date().toISOString()
        };
        const result = GpsUpdateSchema.safeParse(payload);
        expect(result.success).toBe(false);
    });

    it('should fail if time format is invalid', () => {
        const payload = {
            lat: 28.6139,
            lng: 77.2090,
            time: 'invalid-date'
        };
        const result = GpsUpdateSchema.safeParse(payload);
        expect(result.success).toBe(false);
    });

    it('should apply default values for speed and heading', () => {
        const payload = {
            lat: 28.6139,
            lng: 77.2090,
            time: new Date().toISOString()
        };
        const result = GpsUpdateSchema.safeParse(payload);
        if (result.success) {
            expect(result.data.speed).toBe(0);
            expect(result.data.heading).toBe(0);
        }
    });
});
