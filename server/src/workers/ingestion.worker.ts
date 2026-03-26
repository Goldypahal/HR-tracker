import { Kafka } from 'kafkajs';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { GpsUpdateSchema } from '../schemas/gps-schema';

dotenv.config();

const kafka = new Kafka({
    clientId: 'hr-ingestion-worker',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(',')
});

const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/hr_db'
});

const consumer = kafka.consumer({ groupId: 'gps-ingestion-group' });

async function runWorker() {
    await consumer.connect();
    await consumer.subscribe({ topic: 'gps_updates', fromBeginning: true });

    console.log('Ingestion Worker Connected to Kafka');

    let batch: any[] = [];
    const BATCH_SIZE = 500;
    const FLUSH_INTERVAL = 2000; // 2 seconds

    const flushBatch = async () => {
        if (batch.length === 0) return;

        const currentBatch = [...batch];
        batch = [];

        const client = await pgPool.connect();
        try {
            await client.query('BEGIN');
            
            // TimescaleDB optimization: Multi-row insert
            const query = `
                INSERT INTO bus_location_history (time, bus_id, lat, lng, speed, heading, grid_key)
                VALUES ${currentBatch.map((_, i) => `($${i * 7 + 1}, $${i * 7 + 2}, $${i * 7 + 3}, $${i * 7 + 4}, $${i * 7 + 5}, $${i * 7 + 6}, $${i * 7 + 7})`).join(',')}
            `;
            
            const params = currentBatch.flatMap(b => [
                b.time, b.id || b.busId || b.busNo, b.lat, b.lng, b.speed || 0, b.heading || 0, b.gridKey
            ]);

            await client.query(query, params);
            await client.query('COMMIT');
            console.log(`Successfully ingested batch of ${currentBatch.length} GPS updates to TimescaleDB`);
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('Batch Ingestion Error:', err);
            // In production, you'd send these to a Dead Letter Queue (DLQ)
        } finally {
            client.release();
        }
    };

    // Buffer messages and flush periodically or on size limit
    await consumer.run({
        eachMessage: async ({ message }) => {
            if (message.value) {
                try {
                    const rawData = JSON.parse(message.value.toString());
                    
                    // PHASE 3 SECURITY: Schema validation using Zod
                    const validatedData = GpsUpdateSchema.parse(rawData);
                    batch.push(validatedData);

                    if (batch.length >= BATCH_SIZE) {
                        await flushBatch();
                    }
                } catch (e) {
                    console.error('Data Validation Failed in Worker:', e);
                    // Invalid records are dropped or sent to DLQ
                }
            }
        },
    });

    // Background flush interval
    setInterval(flushBatch, FLUSH_INTERVAL);
}

runWorker().catch(console.error);

// Clean shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down worker...');
    await consumer.disconnect();
    await pgPool.end();
    process.exit(0);
});
