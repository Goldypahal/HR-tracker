import { io } from 'socket.io-client';
import { API_BASE_URL } from './config';

export const socket = io(API_BASE_URL, {
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: Infinity
});

// For debugging
socket.on('connect', () => {
    console.log('Connected to WebSocket server:', socket.id);
});

socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket server');
});
