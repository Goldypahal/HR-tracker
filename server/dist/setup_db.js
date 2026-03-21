"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Connect to default 'postgres' db to create new db
const pool = new pg_1.Pool({
    connectionString: 'postgres://postgres:password@localhost:5432/postgres'
});
async function setup() {
    try {
        console.log('Connecting to postgres...');
        // Check if hr_db exists
        const res = await pool.query("SELECT 1 FROM pg_database WHERE datname = 'hr_db'");
        if (res.rowCount === 0) {
            console.log('Creating hr_db...');
            await pool.query('CREATE DATABASE hr_db');
            console.log('hr_db created.');
        }
        else {
            console.log('hr_db already exists.');
        }
    }
    catch (err) {
        console.error('Setup failed:', err);
    }
    finally {
        await pool.end();
    }
}
setup();
