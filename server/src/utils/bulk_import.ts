import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { parseRoadwaysPDF } from './pdf_parser';

dotenv.config();

const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/hr_db'
});

const DATA_DIR = path.resolve(process.cwd(), '../data pdf');

async function bulkImport() {
    console.log('🚀 Starting Bulk PDF Import...');
    console.log(`📁 Target Directory: ${DATA_DIR}`);

    try {
        if (!fs.existsSync(DATA_DIR)) {
            console.error(`❌ Data directory NOT FOUND at: ${DATA_DIR}`);
            return;
        }

        const files = fs.readdirSync(DATA_DIR).filter(file => file.endsWith('.pdf'));
        console.log(`📂 Found ${files.length} PDF files.`);

        let totalRecords = 0;

        for (const file of files) {
            const filePath = path.join(DATA_DIR, file);
            console.log(`📄 Processing: ${file}...`);

            const buffer = fs.readFileSync(filePath);
            const entries = await parseRoadwaysPDF(buffer);

            console.log(`✨ Extracted ${entries.length} records from: ${file}`);

            for (const entry of entries) {
                await pgPool.query(
                    `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, sr_no) 
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [entry.source, entry.destination, entry.via, entry.departure_time, entry.operator, entry.service_type, entry.sr_no]
                );
            }
            totalRecords += entries.length;
        }

        console.log(`✅ SUCCESS: Imported ${totalRecords} records.`);
    } catch (err) {
        console.error('❌ Bulk Import Failed:', err);
    } finally {
        await pgPool.end();
        process.exit();
    }
}

bulkImport();
