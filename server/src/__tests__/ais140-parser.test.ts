import { describe, it, expect } from 'vitest';
import {
  parseAis140String,
  validateAis140Packet,
  calculateHaversineDistanceKm,
} from '../services/ais140.service';

describe('AIS-140 Parser and Sanity Validation Suite', () => {
  it('should parse standard AIS-140 comma-separated sentence correctly', () => {
    // $PVT,VENDOR,v1.0,NORMAL,0,HR-BUS-9901,HR55AB1234,1,20112026,083000,28.4595,N,77.0266,E,45.5,180.0,220,8,1,0*5A
    const raw = '$PVT,VENDOR,v1.0,NORMAL,0,HR-BUS-9901,HR55AB1234,1,20112026,083000,28.4595,N,77.0266,E,45.5,180.0,220,8,1,0*5A';
    const packet = parseAis140String(raw);

    expect(packet).not.toBeNull();
    expect(packet?.imei).toBe('HR-BUS-9901');
    expect(packet?.lat).toBeCloseTo(28.4595);
    expect(packet?.lng).toBeCloseTo(77.0266);
    expect(packet?.speed).toBe(45.5);
    expect(packet?.heading).toBe(180.0);
    expect(packet?.ignition).toBe(true);
    expect(packet?.emergencyStatus).toBe(false);
  });

  it('should parse JSON formatted live feed packet correctly', () => {
    const jsonStr = JSON.stringify({
      imei: 'HR-BUS-4012',
      lat: 29.5334,
      lng: 75.0177,
      speed: 55.0,
      heading: 90,
      timestamp: new Date().toISOString(),
      ignition: true,
      emergency: false,
    });

    const packet = parseAis140String(jsonStr);
    expect(packet).not.toBeNull();
    expect(packet?.imei).toBe('HR-BUS-4012');
    expect(packet?.lat).toBe(29.5334);
    expect(packet?.lng).toBe(75.0177);
    expect(packet?.speed).toBe(55.0);
  });

  it('should detect emergency panic button status in AIS-140 packet', () => {
    const raw = '$PVT,VENDOR,v1.0,ALERT,SOS,HR-BUS-EMERGENCY,HR26C9999,1,20112026,083000,28.6139,N,77.2090,E,30.0,45.0,210,9,1,1*6B';
    const packet = parseAis140String(raw);
    expect(packet).not.toBeNull();
    expect(packet?.emergencyStatus).toBe(true);
  });

  it('should validate positions within Haryana bounds and valid speed', () => {
    const packet = {
      packetType: 'PVT',
      imei: 'HR-BUS-VALID',
      timestamp: new Date(),
      lat: 28.8955, // Rohtak
      lng: 76.6066,
      speed: 48.0,
      heading: 120,
      ignition: true,
      emergencyStatus: false,
    };

    const result = validateAis140Packet(packet);
    expect(result.isValid).toBe(true);
  });

  it('should reject coordinates outside Haryana/NCR bounding box', () => {
    const packet = {
      packetType: 'PVT',
      imei: 'HR-BUS-OFFGRID',
      timestamp: new Date(),
      lat: 19.076, // Mumbai (outside Haryana)
      lng: 72.8777,
      speed: 50.0,
      heading: 0,
      ignition: true,
      emergencyStatus: false,
    };

    const result = validateAis140Packet(packet);
    expect(result.isValid).toBe(false);
    expect(result.reason).toContain('OUTSIDE_HARYANA_BOUNDS');
  });

  it('should reject unrealistic speeds exceeding 120 km/h', () => {
    const packet = {
      packetType: 'PVT',
      imei: 'HR-BUS-OVERSPEED',
      timestamp: new Date(),
      lat: 29.1492, // Hisar
      lng: 75.7217,
      speed: 185.0, // Impossible speed for a state bus
      heading: 90,
      ignition: true,
      emergencyStatus: false,
    };

    const result = validateAis140Packet(packet);
    expect(result.isValid).toBe(false);
    expect(result.reason).toContain('UNREALISTIC_SPEED');
  });

  it('should accurately calculate Haversine distance between cities', () => {
    // Delhi (28.6139, 77.2090) to Chandigarh (30.7333, 76.7794) is ~235-245 km aerial
    const dist = calculateHaversineDistanceKm(28.6139, 77.209, 30.7333, 76.7794);
    expect(dist).toBeGreaterThan(230);
    expect(dist).toBeLessThan(250);
  });
});
