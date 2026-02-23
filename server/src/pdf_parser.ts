const pdf = require('pdf-parse');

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
    const data = await pdf(dataBuffer);
    const text = data.text;

    // Split by newlines and clean up
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

    const entries: BusScheduleEntry[] = [];

    // Most Roadways tables follow a pattern: [Sr No] [Source] [Destination] [Via] [Time] [Service]
    // Or sometimes just: [Source] [Destination] [Time]

    for (const line of lines) {
        // Regex to find a time pattern (e.g., 09:30 AM, 14:20, 9.30 AM)
        const timeMatch = line.match(/(\d{1,2}[:.]\d{2}\s*(?:AM|PM|a\.m\.|p\.m\.)?)/i);

        if (timeMatch) {
            const time = timeMatch[0];
            // Highly heuristic split - assuming the "via" or destination is before the time
            // and the operator/service is after.
            // In many merged PDFs, it's one long line.

            // Example line: "1 SIRSA CHANDIGARH HISAR 05:00 AM ORDINARY ROADWAYS"
            const parts = line.split(/\s+/);

            // Try to pick up source/destination based on caps or known towns if possible
            // For now, let's use a simpler heuristic:
            // Find index of time, anything before it is route info.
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
                // Check if first part is a serial number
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
                source: source.toUpperCase(),
                destination: destination.toUpperCase(),
                via: via || 'DIRECT',
                departure_time: time,
                operator: servicePart.includes('ROADWAYS') ? 'HARYANA ROADWAYS' : 'COOPERATIVE',
                service_type: servicePart.includes('AC') ? 'AC' : 'Ordinary',
                sr_no
            });
        }
    }

    return entries;
}
