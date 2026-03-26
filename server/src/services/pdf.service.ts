const PDFParser = require('pdf2json');

export interface BusScheduleEntry {
    source: string;
    destination: string;
    via: string;
    departure_time: string;
    operator: string;
    service_type: string;
    sr_no?: string;
}

/**
 * Robustly parses text from a Haryana Roadways PDF timetable.
 * Attempts to identify rows based on time patterns and location names.
 */
export async function parseRoadwaysPDF(dataBuffer: Buffer): Promise<BusScheduleEntry[]> {
    return new Promise((resolve, reject) => {
        const pdfParser = new PDFParser(this, 1);

        pdfParser.on("pdfParser_dataError", (errData: any) => reject(errData.parserError));
        pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
            const text = pdfParser.getRawTextContent();
            // Split by newlines and clean up
            const lines = text.split('\n').map((line: string) => line.trim()).filter((line: string) => line.length > 0);

            const entries: BusScheduleEntry[] = [];

            for (const line of lines) {
                // Regex to find a time pattern (e.g., 09:30 AM, 14:20, 9.30 AM)
                const timeMatch = line.match(/(\d{1,2}[:.]\d{2}\s*(?:AM|PM|a\.m\.|p\.m\.)?)/i);

                if (timeMatch) {
                    const time = timeMatch[0];
                    const timeIndex = line.indexOf(time);
                    const routePart = line.substring(0, timeIndex).trim();
                    const servicePart = line.substring(timeIndex + time.length).trim();

                    const routeParts = routePart.split(/\s+/);

                    // Heuristic mapping
                    let sr_no = '';
                    let source = '';
                    let destination = '';
                    let via = '';

                    if (routeParts.length >= 3) {
                        if (/^\d+$/.test(routeParts[0])) {
                            sr_no = routeParts[0];
                            source = routeParts[1];
                            destination = routeParts[2];
                            via = routeParts.slice(3).join(' ');
                        } else {
                            source = routeParts[0];
                            destination = routeParts[1];
                            via = routeParts.slice(2).join(' ');
                        }
                    } else if (routeParts.length === 2) {
                        source = routeParts[0];
                        destination = routeParts[1];
                    } else {
                        source = routeParts[0] || 'Unknown';
                        destination = 'Unknown';
                    }

                    entries.push({
                        source: source.toUpperCase().replace(/\r/g, ''),
                        destination: destination.toUpperCase().replace(/\r/g, ''),
                        via: (via || 'DIRECT').replace(/\r/g, ''),
                        departure_time: time.replace(/\r/g, ''),
                        operator: servicePart.includes('ROADWAYS') ? 'HARYANA ROADWAYS' : 'COOPERATIVE',
                        service_type: servicePart.includes('AC') ? 'AC' : 'Ordinary',
                        sr_no: sr_no.replace(/\r/g, '')
                    });
                }
            }

            resolve(entries);
        });

        pdfParser.parseBuffer(dataBuffer);
    });
}
