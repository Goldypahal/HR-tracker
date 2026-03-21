"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});
async function checkData() {
    try {
        const res = await pool.query('SELECT COUNT(*) FROM bus_schedule');
        console.log('Total records in bus_schedule:', res.rows[0].count);
        const depots = await pool.query('SELECT DISTINCT depot_name FROM bus_schedule');
        console.log('Depots imported:', depots.rows.map(r => r.depot_name).join(', '));
    }
    catch (err) {
        console.error('Error checking data:', err);
    }
    finally {
        await pool.end();
    }
}
checkData();
