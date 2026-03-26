// src/workers/ingestion_worker.ts
import 'dotenv/config';
import { Kafka, EachMessagePayload } from 'kafkajs';
import { getClient } from '../services/db.service';
import { connectRedis, del } from '../services/redis.service';

const kafka = new Kafka({
  clientId: 'hr-ingestion-worker',
  brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
  retry: { initialRetryTime: 300, retries: 8 },
});

const consumer = kafka.consumer({ groupId: 'hr-ingestion-group' });
const producer = kafka.producer();
const admin = kafka.admin();

const GRID_SIZE = 0.01;
const getGridKey = (lat: number, lng: number): string => {
  const gLat = Math.floor(lat / GRID_SIZE) * GRID_SIZE;
  const gLng = Math.floor(lng / GRID_SIZE) * GRID_SIZE;
  return `grid_${gLat.toFixed(3)}_${gLng.toFixed(3)}`;
};

interface LocationEvent {
  busId: string; busNumber: string; lat: number; lng: number;
  speed?: number; heading?: number; timestamp: string; gridKey: string;
}

let buffer: LocationEvent[] = [];

const flushBuffer = async (): Promise<void> => {
  if (!buffer.length) return;
  const batch = buffer.splice(0, buffer.length);
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const vals = batch.map((_, i) => {
      const o = i * 7;
      return `($${o+1},$${o+2},$${o+3},$${o+4},$${o+5},$${o+6},$${o+7})`;
    }).join(',');
    const params = batch.flatMap((e) => [e.timestamp, e.busId, e.busNumber, e.lat, e.lng, e.speed??null, e.heading??null]);
    await client.query(
      `INSERT INTO bus_location_history (time,bus_id,bus_number,lat,lng,speed,heading) VALUES ${vals} ON CONFLICT DO NOTHING`,
      params
    );
    await client.query('COMMIT');
    await del('buses:all');
    console.log('[Worker] Flushed', batch.length, 'events');
  } catch (err) {
    await client.query('ROLLBACK');
    buffer = [...batch, ...buffer];
    console.error('[Worker] Flush error:', err);
  } finally {
    client.release();
  }
};

const sendToDLQ = async (message: string, error: string): Promise<void> => {
  try {
    await producer.send({
      topic: 'bus-locations-dlq',
      messages: [{ value: JSON.stringify({ message, error, timestamp: new Date().toISOString() }) }],
    });
  } catch (err) { console.error('[Worker] DLQ error:', err); }
};

const handleMessage = async ({ message }: EachMessagePayload): Promise<void> => {
  const raw = message.value?.toString();
  if (!raw) return;
  try {
    const d = JSON.parse(raw) as { busId: string; busNumber: string; lat: number; lng: number; speed?: number; heading?: number; timestamp?: string };
    if (!d.busId || !d.lat || !d.lng) throw new Error('Missing busId/lat/lng');
    buffer.push({ ...d, timestamp: d.timestamp ?? new Date().toISOString(), gridKey: getGridKey(d.lat, d.lng) });
    if (buffer.length >= 50) await flushBuffer();
  } catch (err) {
    await sendToDLQ(raw, err instanceof Error ? err.message : String(err));
  }
};

const start = async (): Promise<void> => {
  await connectRedis();
  await admin.connect();
  await admin.createTopics({
    waitForLeaders: true,
    topics: [
      { topic: 'bus-locations', numPartitions: 3, replicationFactor: 1 },
      { topic: 'bus-locations-dlq', numPartitions: 1, replicationFactor: 1 },
    ],
  });
  await admin.disconnect();
  await producer.connect();
  await consumer.connect();
  await consumer.subscribe({ topic: 'bus-locations', fromBeginning: false });
  setInterval(flushBuffer, 2000);
  await consumer.run({ eachMessage: handleMessage });
  console.log('[Worker] Ingestion worker running');
};

const shutdown = async (): Promise<void> => {
  await flushBuffer();
  await consumer.disconnect();
  await producer.disconnect();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
start().catch((err) => { console.error(err); process.exit(1); });
