import fs from 'fs';
import path from 'path';
import { parseRoadwaysPDF } from './pdf_parser';

const PDF_DIR = path.join(__dirname, '../../data pdf');

async function testAllPdfs() {
    if (!fs.existsSync(PDF_DIR)) {
        console.error('PDF directory not found:', PDF_DIR);
        return;
    }

    const files = fs.readdirSync(PDF_DIR).filter(file => file.endsWith('.pdf'));
    console.log(`Found ${files.length} PDF files.\n`);

    const results = [];

    for (const file of files) {
        const filePath = path.join(PDF_DIR, file);
        try {
            const buffer = fs.readFileSync(filePath);
            const entries = await parseRoadwaysPDF(buffer);
            results.push({ file, count: entries.length, success: true });
            console.log(`[OK] ${file}: ${entries.length} entries extracted`);
        } catch (e: any) {
            results.push({ file, count: 0, success: false, error: e.message });
            console.log(`[ERROR] ${file}: Failed to parse -> ${e.message}`);
        }
    }

    console.log('\n--- SUMMARY ---');
    const successful = results.filter(r => r.count > 0);
    const empty = results.filter(r => r.success && r.count === 0);
    const failed = results.filter(r => !r.success);

    console.log(`Total Files: ${files.length}`);
    console.log(`Successfully Parsed (has entries): ${successful.length}`);
    console.log(`Empty (no entries extracted): ${empty.length}`);
    console.log(`Failed (errors): ${failed.length}`);

    if (empty.length > 0) {
        console.log('\nFiles with NO entries extracted (needs parser adjustment):');
        empty.forEach(r => console.log(`- ${r.file}`));
    }
}

testAllPdfs();
