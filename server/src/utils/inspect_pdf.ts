import fs from 'fs';
import path from 'path';
import * as pdfParseModule from 'pdf-parse';
const pdf = (pdfParseModule as any).default || pdfParseModule;

const FILE_PATH = 'g:\\Desktop\\HR\\data pdf\\2025012884077539.pdf';

async function testParse() {
    if (!fs.existsSync(FILE_PATH)) {
        console.log('File not found:', FILE_PATH);
        return;
    }

    const buffer = fs.readFileSync(FILE_PATH);
    const data = await pdf(buffer);

    console.log('--- RAW TEXT ---');
    console.log(data.text);
}

testParse();
