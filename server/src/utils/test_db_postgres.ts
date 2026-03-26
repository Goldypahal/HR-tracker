import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

// Try default postgres user
const pool = new Pool({
    connectionString: 'postgres://postgres:password@localhost:5432/postgres'
});

async function test() {
    try {
        console.log('Connecting slightly different...');
        const res = await pool.query('SELECT NOW()');
        console.log('Connected to postgres DB:', res.rows[0]);
    } catch (err) {
        console.error('Connection failed:', err);
    } finally {
        await pool.end();
    }
}

test();
