"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const TEXT_FILE = 'extracted_text_bulk.txt';
const SQL_FILE = 'import_bulk.sql';
async function generateBulkSQL() {
    console.log('🚀 Generating Bulk SQL from text...');
    try {
        if (!fs_1.default.existsSync(TEXT_FILE)) {
            console.error('❌ Bulk extracted text file NOT FOUND.');
            return;
        }
        const content = fs_1.default.readFileSync(TEXT_FILE, 'utf-8');
        const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        let sql = 'TRUNCATE TABLE bus_schedule;\n';
        let count = 0;
        for (const line of lines) {
            // Skip headers and file markers
            if (line.toLowerCase().startsWith('depot') ||
                line.toLowerCase().startsWith('e time') ||
                line.toLowerCase().startsWith('type of') ||
                line.toLowerCase().startsWith('service') ||
                line.toLowerCase().startsWith('operator') ||
                line.startsWith('--- FILE:')) {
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
            if (routeParts.length < 3)
                continue;
            const depot_name = routeParts[0].replace(/'/g, "''");
            const source = routeParts[1].replace(/'/g, "''");
            const destination = routeParts[2].replace(/'/g, "''");
            const via = (routeParts.slice(3).join(' ') || 'DIRECT').replace(/'/g, "''");
            const service_type = (serviceParts[0] || 'Ordinary').replace(/'/g, "''");
            const operator = (serviceParts[1] || 'HR').replace(/'/g, "''");
            const service_days = (serviceParts.slice(2).join(' ') || 'All days').replace(/'/g, "''");
            sql += `INSERT INTO bus_schedule (depot_name, source, destination, via, departure_time, service_type, operator, service_days) VALUES ('${depot_name}', '${source}', '${destination}', '${via}', '${time}', '${service_type}', '${operator}', '${service_days}');\n`;
            count++;
        }
        fs_1.default.writeFileSync(SQL_FILE, sql);
        console.log(`✅ SUCCESS: Generated Bulk SQL with ${count} records in ${SQL_FILE}`);
    }
    catch (err) {
        console.error('❌ Bulk SQL Generation Failed:', err);
    }
}
generateBulkSQL();
