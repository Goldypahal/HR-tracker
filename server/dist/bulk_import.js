"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
const pdf_parser_1 = require("./pdf_parser");
dotenv_1.default.config();
const pgPool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/hr_db'
});
const DATA_DIR = path_1.default.resolve(process.cwd(), '../data pdf');
async function bulkImport() {
    console.log('🚀 Starting Bulk PDF Import...');
    console.log(`📁 Target Directory: ${DATA_DIR}`);
    try {
        if (!fs_1.default.existsSync(DATA_DIR)) {
            console.error(`❌ Data directory NOT FOUND at: ${DATA_DIR}`);
            return;
        }
        const files = fs_1.default.readdirSync(DATA_DIR).filter(file => file.endsWith('.pdf'));
        console.log(`📂 Found ${files.length} PDF files.`);
        let totalRecords = 0;
        for (const file of files) {
            const filePath = path_1.default.join(DATA_DIR, file);
            console.log(`📄 Processing: ${file}...`);
            const buffer = fs_1.default.readFileSync(filePath);
            const entries = await (0, pdf_parser_1.parseRoadwaysPDF)(buffer);
            console.log(`✨ Extracted ${entries.length} records from: ${file}`);
            for (const entry of entries) {
                await pgPool.query(`INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, sr_no) 
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`, [entry.source, entry.destination, entry.via, entry.departure_time, entry.operator, entry.service_type, entry.sr_no]);
            }
            totalRecords += entries.length;
        }
        console.log(`✅ SUCCESS: Imported ${totalRecords} records.`);
    }
    catch (err) {
        console.error('❌ Bulk Import Failed:', err);
    }
    finally {
        await pgPool.end();
        process.exit();
    }
}
bulkImport();
