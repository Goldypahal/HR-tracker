"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
const schema_1 = require("./schema");
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL
});
async function init() {
    try {
        console.log('Initializing DB Schema...');
        await pool.query(schema_1.initializeDB);
        console.log('Schema Initialized.');
    }
    catch (err) {
        console.error('Schema init failed:', err);
    }
    finally {
        await pool.end();
    }
}
init();
