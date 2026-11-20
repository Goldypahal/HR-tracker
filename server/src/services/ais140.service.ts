// src/services/ais140.service.ts
/**
 * AIS-140 Intelligent Transportation System (ITS) GPS Parser & Validator
 * Mandated by Ministry of Road Transport and Highways (MoRTH), India.
 */

export interface Ais140Packet {
  packetType: string;
  imei: string;
  timestamp: Date;
  lat: number;
  lng: number;
  speed: number; // km/h
  heading: number; // 0 - 360 degrees
  altitude?: number;
  satellites?: number;
  ignition: boolean;
  emergencyStatus: boolean; // Panic / SOS button
  tamperAlert?: boolean;
  raw?: string;
}

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
  packet?: Ais140Packet;
}

// Haryana & National Capital Region (NCR) Geographic Bounding Box
const HARYANA_BOUNDS = {
  minLat: 27.5,
  maxLat: 31.2,
  minLng: 74.0,
  maxLng: 78.2,
};

const MAX_PERMISSIBLE_SPEED_KMH = 120.0;
const MAX_STALE_MINUTES = 10;
const MAX_FUTURE_SECONDS = 120;

// Device last-known state cache for velocity jump validation
const lastDevicePositions = new Map<string, { lat: number; lng: number; time: number }>();

/**
 * Calculates Great-Circle Distance between two points using the Haversine formula (in kilometers)
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Parse standard AIS-140 raw NMEA/ASCII packet or JSON
 * Format: $PVT,VendorID,Firmware,PacketType,Alert,IMEI,VehicleNo,GPSFix,Date,Time,Lat,LatDir,Lng,LngDir,Speed,Heading,Altitude,Satellites,Ignition,Emergency...*checksum
 */
export function parseAis140String(raw: string): Ais140Packet | null {
  try {
    const clean = raw.trim();

    // Handle JSON format
    if (clean.startsWith('{')) {
      const data = JSON.parse(clean);
      return {
        packetType: data.packetType || 'NORMAL',
        imei: data.imei || data.busId || data.gpsId,
        timestamp: new Date(data.timestamp || data.time || Date.now()),
        lat: parseFloat(data.lat),
        lng: parseFloat(data.lng),
        speed: parseFloat(data.speed || 0),
        heading: parseFloat(data.heading || 0),
        altitude: data.altitude ? parseFloat(data.altitude) : undefined,
        satellites: data.satellites ? parseInt(data.satellites, 10) : undefined,
        ignition: data.ignition === true || data.ignition === '1' || data.ignition === 1,
        emergencyStatus: data.emergencyStatus === true || data.emergency === '1' || data.emergency === 1,
        raw: clean,
      };
    }

    // Handle standard AIS-140 comma-delimited sentence
    const parts = clean.replace(/^\$/, '').split('*')[0].split(',');
    if (parts.length < 15) return null;

    // Example AIS-140 structure:
    // [0]: PVT, [1]: Vendor, [2]: Firmware, [3]: PacketType, [4]: AlertID, [5]: IMEI, [6]: VehicleNo,
    // [7]: GPSFix (1=Valid), [8]: Date (DDMMYYYY), [9]: Time (HHMMSS), [10]: Lat, [11]: LatDir,
    // [12]: Lng, [13]: LngDir, [14]: Speed, [15]: Heading, [16]: Altitude, [17]: Sats, [18]: Ignition, [19]: Emergency
    const imei = parts[5] || parts[1];
    let lat = parseFloat(parts[10]);
    if (parts[11] === 'S') lat = -lat;

    let lng = parseFloat(parts[12]);
    if (parts[13] === 'W') lng = -lng;

    const speed = parseFloat(parts[14] || '0');
    const heading = parseFloat(parts[15] || '0');

    // Parse timestamp (Date: DDMMYYYY, Time: HHMMSS)
    let timestamp = new Date();
    if (parts[8] && parts[9] && parts[8].length === 8 && parts[9].length >= 6) {
      const d = parts[8];
      const t = parts[9];
      const day = parseInt(d.substring(0, 2), 10);
      const month = parseInt(d.substring(2, 4), 10) - 1;
      const year = parseInt(d.substring(4, 8), 10);
      const hour = parseInt(t.substring(0, 2), 10);
      const min = parseInt(t.substring(2, 4), 10);
      const sec = parseInt(t.substring(4, 6), 10);
      timestamp = new Date(Date.UTC(year, month, day, hour, min, sec));
    }

    const ignition = parts[18] === '1' || parts[18] === 'ON';
    const emergencyStatus = parts[19] === '1' || parts[4] === 'SOS' || parts[4] === 'EMR';

    return {
      packetType: parts[3] || 'PVT',
      imei,
      timestamp,
      lat,
      lng,
      speed,
      heading,
      altitude: parts[16] ? parseFloat(parts[16]) : undefined,
      satellites: parts[17] ? parseInt(parts[17], 10) : undefined,
      ignition,
      emergencyStatus,
      raw: clean,
    };
  } catch (err) {
    return null;
  }
}

/**
 * Validates AIS-140 GPS packet according to industrial requirements
 */
export function validateAis140Packet(packet: Ais140Packet): ValidationResult {
  // 1. Basic coordinate sanity
  if (isNaN(packet.lat) || isNaN(packet.lng) || !packet.imei) {
    return { isValid: false, reason: 'INVALID_COORDINATES_OR_IMEI' };
  }

  // 2. Haryana & NCR Geographic Bounds Check
  if (
    packet.lat < HARYANA_BOUNDS.minLat ||
    packet.lat > HARYANA_BOUNDS.maxLat ||
    packet.lng < HARYANA_BOUNDS.minLng ||
    packet.lng > HARYANA_BOUNDS.maxLng
  ) {
    return {
      isValid: false,
      reason: `OUTSIDE_HARYANA_BOUNDS: (${packet.lat}, ${packet.lng})`,
    };
  }

  // 3. Speed Limit Check (max 120 km/h)
  if (packet.speed < 0 || packet.speed > MAX_PERMISSIBLE_SPEED_KMH) {
    return {
      isValid: false,
      reason: `UNREALISTIC_SPEED: ${packet.speed} km/h`,
    };
  }

  // 4. Timestamp Sanity Check (no stale or future timestamps)
  const now = Date.now();
  const packetTime = packet.timestamp.getTime();
  const diffMinutes = (now - packetTime) / (1000 * 60);

  if (diffMinutes > MAX_STALE_MINUTES) {
    return {
      isValid: false,
      reason: `STALE_DATA: ${diffMinutes.toFixed(1)} minutes old`,
    };
  }

  if (packetTime - now > MAX_FUTURE_SECONDS * 1000) {
    return {
      isValid: false,
      reason: 'FUTURE_TIMESTAMP_DETECTED',
    };
  }

  // 5. Impossible Velocity Jump Check
  const lastState = lastDevicePositions.get(packet.imei);
  if (lastState) {
    const timeDeltaSec = (packetTime - lastState.time) / 1000;
    if (timeDeltaSec > 0 && timeDeltaSec < 120) {
      const distanceKm = calculateHaversineDistanceKm(
        lastState.lat,
        lastState.lng,
        packet.lat,
        packet.lng
      );
      const calculatedSpeedKmh = (distanceKm / timeDeltaSec) * 3600;

      // If bus appears to have moved at > 130 km/h between pings, drop as GPS glitch
      if (calculatedSpeedKmh > 130.0 && distanceKm > 0.5) {
        return {
          isValid: false,
          reason: `IMPOSSIBLE_COORDINATE_JUMP: ${distanceKm.toFixed(2)} km in ${timeDeltaSec}s (${calculatedSpeedKmh.toFixed(0)} km/h)`,
        };
      }
    }
  }

  // Update last known valid position
  lastDevicePositions.set(packet.imei, {
    lat: packet.lat,
    lng: packet.lng,
    time: packetTime,
  });

  return { isValid: true, packet };
}
