// src/workers/ingestion.worker.ts
import 'dotenv/config';
import { Kafka, EachMessagePayload } from 'kafkajs';
import pool, { getClient } from '../services/db.service';
import { connectRedis, set, hGetAll } from '../services/redis.service';
import { parseAis140String, validateAis140Packet, Ais140Packet } from '../services/ais140.service';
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

  // Compute map-matching & ETA
  const matched = matchPointToRoute(packet.lat, packet.lng, []);
  const etaInfo = calculateBusEta(packet.imei, matched.matchedLat, matched.matchedLng, packet.speed, []);

  const event: ProcessedGpsEvent = {
    busId: packet.imei,
    busNumber: packet.imei,
    routeId: 'ROUTE_ACTIVE',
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
