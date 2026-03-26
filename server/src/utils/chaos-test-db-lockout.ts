import { Pool } from 'pg';

// MOCK: CHAOS TEST SCENARIO 1 (Database Lockout)
// Topic: How the Ingestion Worker handles 'Connection Refused' during peak load

const pgPool = new Pool({
    connectionString: 'postgres://postgres:password@localhost:5432/hr_db'
});

async function simulateDatabaseLockout() {
    console.log('🧪 CHAOS TEST: Starting Database Lockout Scenario...');
    
    let isDatabaseDown = true; // Simulating 'docker stop timescaledb'
    let retryCount = 0;
    const MAX_RETRIES = 5;

    async function attemptIngestion(batch: any[]) {
        if (isDatabaseDown) {
            console.warn(`[INGESTOR] ⚠️ Database is DOWN! Kafka offsets NOT committed. Holding ${batch.length} messages in memory...`);
            retryCount++;
            
            if (retryCount >= MAX_RETRIES) {
                console.error('[INGESTOR] 🚨 Maximum retries reached. Triggering circuit breaker / Alerting Ops.');
                // Restoring database for demo resolution
                console.log('--- 🔧 SERVICE RESTORATION (Self-healing simulation) ---');
                isDatabaseDown = false; 
            }
            
            // Wait for backoff
            await new Promise(r => setTimeout(r, 2000));
            return false;
        }

        const client = await pgPool.connect();
        try {
            console.log(`[INGESTOR] ✅ Database RESTORED. Flushing buffered batch of ${batch.length} messages...`);
            // Insert logic here...
            return true;
        } finally {
            client.release();
        }
    }

    // Mock incoming Kafka batch
    const mockBatch = Array(500).fill({ bus_id: 'HR01', lat: 28.4, lng: 77.0, time: new Date() });

    while (true) {
        const success = await attemptIngestion(mockBatch);
        if (success) break;
    }
}

simulateDatabaseLockout().catch(console.error);
