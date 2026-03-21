"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const connectionString = process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/hr_db';
console.log('🔌 Connection String:', connectionString);
const pgPool = new pg_1.Pool({
    connectionString
});
const TEXT_FILE = 'extracted_text.txt';
async function importText() {
    console.log('🚀 Starting Text-based Import...');
    try {
        // Test connection
        const testRes = await pgPool.query('SELECT current_database(), current_user');
        console.log('✅ Connected to:', testRes.rows[0]);
        if (!fs_1.default.existsSync(TEXT_FILE)) {
            console.error('❌ Extracted text file NOT FOUND.');
            return;
        }
        const content = fs_1.default.readFileSync(TEXT_FILE, 'utf-8');
        const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        let importedCount = 0;
        for (const line of lines) {
            if (line.toLowerCase().startsWith('depot') || line.toLowerCase().startsWith('e time') || line.toLowerCase().startsWith('type of') || line.toLowerCase().startsWith('service') || line.toLowerCase().startsWith('operator')) {
                continue;
            }
            const timeMatch = line.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)/i);
            if (!timeMatch)
                continue;
            const time = timeMatch[0];
            const timeIndex = line.indexOf(time);
            const beforeTime = line.substring(0, timeIndex).trim();
            const afterTime = line.substring(timeIndex + time.length).trim();
            const routeParts = beforeTime.split(/\s+/);
            const serviceParts = afterTime.split(/\s+/);
            const depot_name = routeParts[0];
            const source = routeParts[1];
            const destination = routeParts[2];
            const via = routeParts.slice(3).join(' ') || 'DIRECT';
            const service_type = serviceParts[0];
            const operator = serviceParts[1];
            const service_days = serviceParts.slice(2).join(' ');
            await pgPool.query(`INSERT INTO bus_schedule (depot_name, source, destination, via, departure_time, service_type, operator, service_days) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [depot_name, source, destination, via, time, service_type, operator, service_days]);
            importedCount++;
        }
        console.log(`✅ SUCCESS: Imported ${importedCount} records from text.`);
        const finalCount = await pgPool.query('SELECT count(*) FROM bus_schedule');
        console.log('📊 FINAL COUNT IN DB:', finalCount.rows[0].count);
    }
    catch (err) {
        console.error('❌ Import Failed:', err);
    }
    finally {
        await pgPool.end();
        process.exit();
    }
}
importText();
