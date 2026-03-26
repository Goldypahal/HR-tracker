const { io } = require('socket.io-client');
const client = io('http://localhost:3000');
client.on('connect', () => {
    console.log('CLIENT CONNECTED');
    client.on('bus_location', data => {
        console.log('RECEIVED EVENT', data.id);
        client.disconnect();
        process.exit(0);
    });
});
setTimeout(() => {
    console.error('TIMEOUT');
    process.exit(1);
}, 10000);
