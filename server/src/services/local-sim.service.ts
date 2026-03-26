import { Server as SocketServer } from 'socket.io';
import { dbService } from './db.service';

const towns: Record<string, { lat: number, lng: number }> = {
    'SIRSA': { lat: 29.5334, lng: 75.0177 },
    'DELHI': { lat: 28.6139, lng: 77.2090 },
    'CHANDIGARH': { lat: 30.7333, lng: 76.7794 },
    'GURGAON': { lat: 28.4595, lng: 77.0266 },
    'GURUGRAM': { lat: 28.4595, lng: 77.0266 },
    'HISAR': { lat: 29.1492, lng: 75.7217 },
    'ROHTAK': { lat: 28.8955, lng: 76.6066 },
    'PANIPAT': { lat: 29.3909, lng: 76.9635 },
    'SONIPAT': { lat: 28.9950, lng: 77.0151 },
    'SONEPAT': { lat: 28.9950, lng: 77.0151 },
    'AMBALA': { lat: 30.3782, lng: 76.7767 },
    'KARNAL': { lat: 29.6857, lng: 76.9907 },
    'PALWAL': { lat: 28.1447, lng: 77.3323 },
    'JIND': { lat: 29.3176, lng: 76.3174 },
    'FATEHABAD': { lat: 29.5122, lng: 75.4520 },
    'KAITHAL': { lat: 29.8035, lng: 76.3996 },
    'KURUKSHETRA': { lat: 29.9691, lng: 76.8783 },
    'REWARI': { lat: 28.1833, lng: 76.6167 },
    'BHIWANI': { lat: 28.7907, lng: 76.1322 },
};

interface LocalSimBus {
    id: string;
    source: string;
    destination: string;
    progress: number;
    speed: number;
    type: string;
    busNo: string;
}

let simulatedBuses: LocalSimBus[] = [];

export const getSimulatedBuses = () => simulatedBuses;

export async function startLocalSimulation(io: SocketServer) {
    try {
        console.log('[Sim] Loading buses from DB for local simulation...');
        const buses = await dbService.getBuses();
        console.log(`[Sim] Found ${buses.length} buses in DB.`);
        
        simulatedBuses = buses.map(b => ({
            id: b.gpsId,
            source: (b.source || 'SONIPAT').toUpperCase().trim(),
            destination: (b.destination || 'DELHI').toUpperCase().trim(),
            progress: Math.random(),
            speed: 0.005 + Math.random() * 0.01,
            type: b.type || 'Ordinary',
            busNo: b.busNo
        })).filter(b => {
            const hasCoords = towns[b.source] && towns[b.destination];
            if (!hasCoords) {
                // console.log(`[Sim] Skipping bus ${b.id} due to missing coords for ${b.source} -> ${b.destination}`);
            }
            return hasCoords && b.id;
        });

        console.log(`[Sim] Local simulator running for ${simulatedBuses.length} buses.`);

        setInterval(() => {
            simulatedBuses.forEach(bus => {
                bus.progress += bus.speed;
                if (bus.progress > 1) bus.progress = 0;

                const start = towns[bus.source];
                const end = towns[bus.destination];

                const lat = start.lat + (end.lat - start.lat) * bus.progress + (Math.random() - 0.5) * 0.001;
                const lng = start.lng + (end.lng - start.lng) * bus.progress + (Math.random() - 0.5) * 0.001;

                const update = {
                    id: bus.id,
                    routeId: bus.busNo,
                    lat,
                    lng,
                    speed: Math.floor(40 + Math.random() * 30),
                    passengers: Math.floor(Math.random() * 50),
                    type: bus.type,
                    status: 'active',
                    timestamp: new Date()
                };

                // Emit to ALL connected clients for simplicity in dev
                io.emit('bus_location', update);
            });
        }, 3000);
    } catch (err) {
        console.error('[Sim] Loop failed:', err);
    }
}
