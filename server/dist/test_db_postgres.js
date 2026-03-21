"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Try default postgres user
const pool = new pg_1.Pool({
    connectionString: 'postgres://postgres:password@localhost:5432/postgres'
});
async function test() {
    try {
        console.log('Connecting slightly different...');
        const res = await pool.query('SELECT NOW()');
        console.log('Connected to postgres DB:', res.rows[0]);
    }
    catch (err) {
        console.error('Connection failed:', err);
    }
    finally {
        await pool.end();
    }
}
test();
