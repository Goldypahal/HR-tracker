import { Capacitor } from '@capacitor/core';
import axios from 'axios';

// 1. For EMULATOR: Use '10.0.2.2'
// 2. For PHYSICAL DEVICE: Use your PC's IP (e.g., '192.168.0.104')
const SERVER_IP = '10.0.2.2';

export const API_BASE_URL = Capacitor.isNativePlatform()
    ? `http://${SERVER_IP}:3000`
    : `http://${window.location.hostname}:3000`;

export const SOCKET_URL = API_BASE_URL;

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' }
});

// Auth interceptor
api.interceptors.request.use(config => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export default api;

console.log('API Configuration Loaded:', {
    platform: Capacitor.getPlatform(),
    baseUrl: API_BASE_URL
});
