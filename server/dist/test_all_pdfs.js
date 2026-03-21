"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pdf_parser_1 = require("./pdf_parser");
const PDF_DIR = path_1.default.join(__dirname, '../../data pdf');
async function testAllPdfs() {
    if (!fs_1.default.existsSync(PDF_DIR)) {
        console.error('PDF directory not found:', PDF_DIR);
        return;
    }
    const files = fs_1.default.readdirSync(PDF_DIR).filter(file => file.endsWith('.pdf'));
    console.log(`Found ${files.length} PDF files.\n`);
    const results = [];
    for (const file of files) {
        const filePath = path_1.default.join(PDF_DIR, file);
        try {
            const buffer = fs_1.default.readFileSync(filePath);
            const entries = await (0, pdf_parser_1.parseRoadwaysPDF)(buffer);
            results.push({ file, count: entries.length, success: true });
            console.log(`[OK] ${file}: ${entries.length} entries extracted`);
        }
        catch (e) {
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
