import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});

async function test() {
    try {
        console.log('Connecting to DB...');
        const res = await pool.query('SELECT NOW()');
        console.log('Connected:', res.rows[0]);
        const count = await pool.query('SELECT COUNT(*) FROM bus_schedule');
        console.log('Bus Schedule Count:', count.rows[0]);
    } catch (err) {
        console.error('Connection failed:', err);
    } finally {
        await pool.end();
    }
}

test();
