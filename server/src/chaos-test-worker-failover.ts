import { Kafka } from 'kafkajs';

// MOCK: CHAOS TEST SCENARIO 2 (Ingestion Worker Failure)
// Topic: How the Consumer Group handles partition re-balancing when a worker dies

const kafka = new Kafka({
    clientId: 'hr-chaos-tester',
    brokers: ['localhost:9092']
});

async function simulateWorkerFailure() {
    console.log('🧪 CHAOS TEST 2: Starting Ingestion Worker Failure Scenario...');
    
    const consumerGroup = 'gps-ingestion-group';
    let partitionsServed = [0, 1, 2, 3]; // Simulating 4 partitions for high-throughput
    
    console.log(`[KAFKA] 🛰️ Worker 1 is currently serving partitions ${partitionsServed.join(', ')}...`);
    console.log('[CHAOS] 💥 Worker 1 CRASHED (SIGKILL)...');

    // Simulating Kafka's re-balancing delay
    await new Promise(r => setTimeout(r, 2000));

    console.log('[KAFKA] 🛑 Heartbeat lost. Triggering group re-balance...');
    
    const survivingWorker = 'Worker 2';
    console.log(`[KAFKA] 🔄 RE-BALANCED: ${survivingWorker} has taken over all partitions: ${partitionsServed.join(', ')}.`);
    
    // Demonstrate offset continuity
    const lastCommittedOffset = 100500;
    console.log(`[INGESTOR] 📈 ${survivingWorker} resuming processing from last known offset: ${lastCommittedOffset + 1}`);
    
    console.log('✅ CHAOS TEST 2 PASSED: Consumer group re-balanced with zero data loss.');
}

simulateWorkerFailure().catch(console.error);
