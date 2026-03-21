"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});
const DATASET_DIR = path_1.default.join(__dirname, '../../hr_bus_tracker_flutter/Dataset');
const CSV_FILES = [
    'ilovepdf_merged_cleaned.csv',
    'ilovepdf_merged (2)_cleaned.csv',
    '202501301180378513_merged_cleaned.csv',
    '20250130363346608_merged (1).xlsx_cleaned.csv',
    '1.csv',
    'bus_timetable_cleaned.csv'
];
function parseCSVLine(line) {
    const result = [];
    let currentField = '';
    let insideQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            insideQuotes = !insideQuotes;
        }
        else if (char === ',' && !insideQuotes) {
            result.push(currentField.trim());
            currentField = '';
        }
        else {
            currentField += char;
        }
    }
    result.push(currentField.trim());
    return result;
}
async function importBusSchedule() {
    try {
        console.log('Starting import...');
        await pool.query('DROP TABLE IF EXISTS bus_schedule');
        await pool.query(`
            CREATE TABLE bus_schedule (
                id SERIAL PRIMARY KEY,
                sr_no TEXT,
                depot_name TEXT,
                source TEXT,
                destination TEXT,
                via TEXT,
                departure_time TEXT,
                service_type TEXT,
                operator TEXT,
                service_days TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        for (const file of CSV_FILES) {
            console.log(`Processing ${file}...`);
            const filePath = path_1.default.join(DATASET_DIR, file);
            if (!fs_1.default.existsSync(filePath)) {
                console.warn(`File not found: ${filePath}`);
                continue;
            }
            const fileContent = fs_1.default.readFileSync(filePath, 'utf-8');
            const lines = fileContent.split(/\r?\n/);
            if (lines.length === 0)
                continue;
            // Detect headers to map columns dynamically
            const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
            console.log(`Headers for ${file}:`, headers);
            const getIndex = (possibleNames) => {
                return headers.findIndex(h => possibleNames.some(name => h.includes(name.toLowerCase())));
            };
            const mapping = {
                sr_no: getIndex(['sr.no', 'sr no', 'sr_no']),
                depot_name: getIndex(['depot', 'bus stand name']),
                source: getIndex(['from', 'source']),
                destination: getIndex(['to', 'destination']),
                via: getIndex(['via']),
                departure_time: getIndex(['departure', 'time']),
                service_type: getIndex(['type', 'service']),
                operator: getIndex(['operator']),
                service_days: getIndex(['days'])
            };
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line)
                    continue;
                try {
                    const record = parseCSVLine(line);
                    const getValue = (idx) => idx !== -1 && idx < record.length ? record[idx] : null;
                    const row = {
                        sr_no: getValue(mapping.sr_no),
                        depot_name: getValue(mapping.depot_name),
                        source: getValue(mapping.source),
                        destination: getValue(mapping.destination),
                        via: getValue(mapping.via),
                        departure_time: getValue(mapping.departure_time),
                        service_type: getValue(mapping.service_type),
                        operator: getValue(mapping.operator),
                        service_days: getValue(mapping.service_days)
                    };
                    if (row.source && row.destination && row.departure_time) {
                        await pool.query(`INSERT INTO bus_schedule 
                            (sr_no, depot_name, source, destination, via, departure_time, service_type, operator, service_days) 
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`, [row.sr_no, row.depot_name, row.source, row.destination, row.via, row.departure_time, row.service_type, row.operator, row.service_days]);
                    }
                }
                catch (e) {
                    // Skip errors
                }
            }
        }
        console.log('Import completed successfully.');
    }
    catch (err) {
        console.error('Import failed:', err);
    }
    finally {
        await pool.end();
    }
}
importBusSchedule();
