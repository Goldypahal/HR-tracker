import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});

async function setupTables() {
    const client = await pool.connect();
    try {
        console.log('Creating tickets table...');
        await client.query(`
            CREATE TABLE IF NOT EXISTS tickets (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255) NOT NULL,
                source VARCHAR(255) NOT NULL,
                destination VARCHAR(255) NOT NULL,
                fare_amount INTEGER NOT NULL,
                purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(50) DEFAULT 'ACTIVE',
                qr_signature TEXT NOT NULL
            );
        `);
        console.log('Tickets table created/verified.');

        console.log('Creating sos_alerts table...');
        await client.query(`
            CREATE TABLE IF NOT EXISTS sos_alerts (
                id SERIAL PRIMARY KEY,
                user_id VARCHAR(255),
                lat DOUBLE PRECISION,
                lng DOUBLE PRECISION,
                bus_id VARCHAR(255),
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(50) DEFAULT 'ACTIVE'
            );
        `);
        console.log('SOS Alerts table created/verified.');
    } catch (err) {
        console.error('Error creating tables:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

setupTables();
