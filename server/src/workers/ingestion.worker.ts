// src/workers/ingestion.worker.ts
import 'dotenv/config';
import { Kafka, EachMessagePayload } from 'kafkajs';
import pool, { getClient } from '../services/db.service';
import { connectRedis } from '../services/redis.service';
import { parseAis140String, validateAis140Packet } from '../services/ais140.service';
import { matchPointToRoute } from '../services/map-matching.service';
import { calculateBusEta } from '../services/eta.service';
import { queueBusLocationUpdate } from '../services/socket.service';

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'hr-ingestion-worker',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  retry: { initialRetryTime: 300, retries: 8 },
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'hr-ingestion-group' });

const BATCH_SIZE = 500;
const FLUSH_INTERVAL_MS = 2000;

interface ProcessedGpsEvent {
  busId: string;
  busNumber: string;
  routeId: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  timestamp: Date;
  gridKey: string;
  state: string;
  etaMinutes: number;
  nextStop: string;
}

let eventBuffer: ProcessedGpsEvent[] = [];

// Helper to compute geographic grid key
const getGridKey = (lat: number, lng: number): string => {
  const GRID_SIZE = 0.01;
  const gLat = Math.floor(lat / GRID_SIZE) * GRID_SIZE;
  const gLng = Math.floor(lng / GRID_SIZE) * GRID_SIZE;
  return `grid_${gLat.toFixed(3)}_${gLng.toFixed(3)}`;
};

// Key waypoint coordinates for Haryana Roadways corridors
const HARYANA_WAYPOINTS: Record<string, { lat: number; lng: number }> = {
  DELHI: { lat: 28.6139, lng: 77.209 },
  GURGAON: { lat: 28.4595, lng: 77.0266 },
  GURUGRAM: { lat: 28.4595, lng: 77.0266 },
  FARIDABAD: { lat: 28.4089, lng: 77.3178 },
  SONIPAT: { lat: 28.995, lng: 77.0151 },
  PANIPAT: { lat: 29.3909, lng: 76.9635 },
  KARNAL: { lat: 29.6857, lng: 76.9907 },
  KURUKSHETRA: { lat: 29.9691, lng: 76.8783 },
  AMBALA: { lat: 30.3782, lng: 76.7767 },
  CHANDIGARH: { lat: 30.7333, lng: 76.7794 },
  ROHTAK: { lat: 28.8955, lng: 76.6066 },
  HISAR: { lat: 29.1492, lng: 75.7217 },
  BHIWANI: { lat: 28.7907, lng: 76.1322 },
  SIRSA: { lat: 29.5334, lng: 75.0177 },
  FATEHABAD: { lat: 29.5122, lng: 75.452 },
  JIND: { lat: 29.3176, lng: 76.3174 },
  KAITHAL: { lat: 29.8035, lng: 76.3996 },
  REWARI: { lat: 28.1833, lng: 76.6167 },
  PALWAL: { lat: 28.1447, lng: 77.3323 },
};

function resolveRouteStops(source?: string, destination?: string, via?: string): Array<{ name: string; lat: number; lng: number }> {
  const stops: Array<{ name: string; lat: number; lng: number }> = [];
  const src = (source || '').toUpperCase().trim();
  const dest = (destination || '').toUpperCase().trim();
  const viaList = (via || '').toUpperCase().split(/[,/-]/).map((s) => s.trim()).filter(Boolean);

  if (src && HARYANA_WAYPOINTS[src]) stops.push({ name: src, ...HARYANA_WAYPOINTS[src] });
  for (const v of viaList) {
    if (HARYANA_WAYPOINTS[v]) stops.push({ name: v, ...HARYANA_WAYPOINTS[v] });
  }
  if (dest && HARYANA_WAYPOINTS[dest]) stops.push({ name: dest, ...HARYANA_WAYPOINTS[dest] });

  if (stops.length >= 2) return stops;

  // Default corridor if route stops not yet populated
  return [
    { name: 'DELHI', lat: 28.6139, lng: 77.209 },
    { name: 'PANIPAT', lat: 29.3909, lng: 76.9635 },
    { name: 'CHANDIGARH', lat: 30.7333, lng: 76.7794 },
  ];
}

const busRouteCache = new Map<string, { busNo: string; routeId: string; stops: Array<{ name: string; lat: number; lng: number }> }>();

async function getBusRouteInfo(busIdOrImei: string) {
  if (busRouteCache.has(busIdOrImei)) {
    return busRouteCache.get(busIdOrImei)!;
  }

  try {
    const result = await pool.query(
      `SELECT "busNo", source, destination, via FROM buses WHERE "gpsId" = $1 OR "busNo" = $1 LIMIT 1`,
      [busIdOrImei]
    );

    if (result.rows.length > 0) {
      const b = result.rows[0];
      const stops = resolveRouteStops(b.source, b.destination, b.via);
      const info = {
        busNo: b.busNo || busIdOrImei,
        routeId: `${b.source || 'DEPOT'}-${b.destination || 'DEST'}`,
        stops,
      };
      busRouteCache.set(busIdOrImei, info);
      return info;
    }
  } catch (err) {
    // DB lookup fallback
  }

  const fallback = {
    busNo: busIdOrImei,
    routeId: 'HR-ACTIVE-CORRIDOR',
    stops: resolveRouteStops('DELHI', 'CHANDIGARH', 'PANIPAT'),
  };
  busRouteCache.set(busIdOrImei, fallback);
  return fallback;
}

/**
 * Flushes buffered GPS events to TimescaleDB in a single bulk transaction
 */
async function flushBuffer(): Promise<void> {
  if (eventBuffer.length === 0) return;

  const batch = eventBuffer.splice(0, eventBuffer.length);
  const client = await getClient();

  try {
    await client.query('BEGIN');

    // TimescaleDB multi-row insert into bus_location_history
    const valuesClause = batch
      .map((_, i) => {
        const offset = i * 7;
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7})`;
      })
      .join(',');

    const queryParams = batch.flatMap((e) => [
      e.timestamp,
      e.busId,
      e.lat,
      e.lng,
      e.speed,
      e.heading,
      e.gridKey,
    ]);

    await client.query(
      `INSERT INTO bus_location_history (time, bus_id, lat, lng, speed, heading, grid_key)
       VALUES ${valuesClause}`,
      queryParams
    );

    // Update latest bus live states in bus_live_state table
    for (const e of batch) {
      await client.query(
        `INSERT INTO bus_live_state (bus_id, route_id, bus_number, state, lat, lng, speed, heading, eta_minutes, next_stop, last_ping)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (bus_id) DO UPDATE
           SET lat = EXCLUDED.lat,
               lng = EXCLUDED.lng,
               speed = EXCLUDED.speed,
               heading = EXCLUDED.heading,
               state = EXCLUDED.state,
               eta_minutes = EXCLUDED.eta_minutes,
               next_stop = EXCLUDED.next_stop,
               last_ping = EXCLUDED.last_ping`,
        [e.busId, e.routeId, e.busNumber, e.state, e.lat, e.lng, e.speed, e.heading, e.etaMinutes, e.nextStop, e.timestamp]
      );
    }

    await client.query('COMMIT');
    console.log(`[Ingestion Worker] 🚀 Flushed ${batch.length} clean GPS records to TimescaleDB`);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error('[Ingestion Worker] Error flushing batch:', err.message);
  } finally {
    client.release();
  }
}

/**
 * Ingest and process a single raw AIS-140 packet
 */
export async function processRawGpsMessage(rawMessage: string): Promise<boolean> {
  const parsed = parseAis140String(rawMessage);
  if (!parsed) return false;

  const validation = validateAis140Packet(parsed);
  if (!validation.isValid) {
    // Drop invalid packet (e.g. speed > 120, outside Haryana, stale timestamp)
    return false;
  }

  const packet = validation.packet!;
  const gridKey = getGridKey(packet.lat, packet.lng);

  // Lookup assigned route and stops
  const routeInfo = await getBusRouteInfo(packet.imei);

  // Compute map-matching & ETA along assigned corridor
  const matched = matchPointToRoute(packet.lat, packet.lng, routeInfo.stops);
  const etaInfo = calculateBusEta(packet.imei, matched.matchedLat, matched.matchedLng, packet.speed, routeInfo.stops);

  const event: ProcessedGpsEvent = {
    busId: packet.imei,
    busNumber: routeInfo.busNo,
    routeId: routeInfo.routeId,
    lat: matched.matchedLat,
    lng: matched.matchedLng,
    speed: packet.speed,
    heading: packet.heading,
    timestamp: packet.timestamp,
    gridKey,
    state: etaInfo.state,
    etaMinutes: etaInfo.nextStopEtaMinutes,
    nextStop: etaInfo.nextStop,
  };

  eventBuffer.push(event);

  // Queue to WebSocket batcher for live route & stop subscriptions
  queueBusLocationUpdate({
    id: event.busId,
    routeId: event.routeId,
    busNo: event.busNumber,
    lat: event.lat,
    lng: event.lng,
    speed: event.speed,
    heading: event.heading,
    gridKey: event.gridKey,
    eta: event.etaMinutes,
    status: event.state,
    timestamp: event.timestamp,
  });

  if (eventBuffer.length >= BATCH_SIZE) {
    await flushBuffer();
  }

  return true;
}

/**
 * Main Worker Loop for Kafka stream consumption
 */
export async function runIngestionWorker(): Promise<void> {
  try {
    await connectRedis();
    await consumer.connect();
    await consumer.subscribe({ topics: ['gps.raw', 'gps_updates'], fromBeginning: false });

    console.log('[Ingestion Worker] Connected to Kafka. Listening for AIS-140 GPS streams...');

    // Periodic flush interval
    setInterval(flushBuffer, FLUSH_INTERVAL_MS);

    await consumer.run({
      eachMessage: async ({ message }: EachMessagePayload) => {
        if (!message.value) return;
        const rawString = message.value.toString();
        await processRawGpsMessage(rawString);
      },
    });
  } catch (err: any) {
    console.error('[Ingestion Worker] Critical error:', err.message);
  }
}

// Auto-run if executed directly
if (require.main === module) {
  runIngestionWorker();
}
