import mqtt from 'mqtt';

const client = mqtt.connect('mqtt://localhost:1884');

// Mock Data Source - In reality this would come from the database
const BUSES = [
    { id: 'HR-PA-9288', route: 'Palwal -> Chandigarh', lat: 29.0588, lng: 76.0856 },
    { id: 'HR-PA-5390', route: 'Palwal -> Chandigarh', lat: 29.1344, lng: 76.5054 },
    { id: 'HR-PA-1955', route: 'Palwal -> Delhi', lat: 28.1147, lng: 77.4532 },
];

client.on('connect', () => {
    console.log('Simulator connected to MQTT');

    setInterval(() => {
        BUSES.forEach(bus => {
            // Simulate movement: Random small delta
            bus.lat += (Math.random() - 0.5) * 0.001;
            bus.lng += (Math.random() - 0.5) * 0.001;

            const update = {
                number: bus.id,
                lat: bus.lat,
                lng: bus.lng,
                speed: Math.floor(Math.random() * 60) + 20,
                timestamp: new Date().toISOString(),
                route: bus.route
            };

            console.log(`Publishing update for ${bus.id}`);
            client.publish(`bus/updates/${bus.id}`, JSON.stringify(update));
        });
    }, 2000); // Update every 2 seconds
});
