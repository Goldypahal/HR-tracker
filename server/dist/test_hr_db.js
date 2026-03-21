"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/hr_db'
});
async function test() {
    try {
        console.log('Connecting to hr_db...');
        const res = await pool.query('SELECT NOW()');
        console.log('Connected to hr_db:', res.rows[0]);
        const count = await pool.query('SELECT COUNT(*) FROM bus_schedule');
        console.log('Total Schedule records (from CSVs):', count.rows[0].count);
        console.log('\n--- Sample Records (New Schema) ---');
        const samples = await pool.query("SELECT sr_no, depot_name, source, destination, departure_time, service_type FROM bus_schedule LIMIT 10");
        console.table(samples.rows);
    }
    catch (err) {
        console.error('Connection failed:', err);
    }
    finally {
        await pool.end();
    }
}
test();
