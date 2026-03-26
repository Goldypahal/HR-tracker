import { Pool } from 'pg';
import dotenv from 'dotenv';
import { initializeDB } from './schema';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function init() {
    try {
        console.log('Initializing DB Schema...');
        await pool.query(initializeDB);
        console.log('Schema Initialized.');
    } catch (err) {
        console.error('Schema init failed:', err);
    } finally {
        await pool.end();
    }
}

init();
