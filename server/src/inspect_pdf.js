const fs = require('fs');
const pdf = require('pdf-parse');

const FILE_PATH = 'g:\\Desktop\\HR\\data pdf\\2025012884077539.pdf';

async function testParse() {
    console.log('PDF-PARSE IMPORT TYPE:', typeof pdf);
    console.log('PDF-PARSE KEYS:', Object.keys(pdf));

    const buffer = fs.readFileSync(FILE_PATH);
    try {
        let pdfFunc = pdf;
        if (typeof pdf.default === 'function') {
            console.log('Using pdf.default');
            pdfFunc = pdf.default;
        }

        if (typeof pdfFunc !== 'function') {
            console.error('PDF-PARSE is not a function!');
            return;
        }

        const data = await pdfFunc(buffer);
        console.log('--- RAW TEXT ---');
        console.log(data.text);
    } catch (e) {
        console.error('FULL ERROR STACK:');
        console.error(e.stack || e);
    }
}

testParse();
