import { Capacitor } from '@capacitor/core';
import axios from 'axios';

// Production: set VITE_API_URL in Vercel environment variables
// Development: auto-uses same hostname on port 3000
const SERVER_IP = '10.0.2.2'; // Android emulator

export const API_BASE_URL = Capacitor.isNativePlatform()
    ? `http://${SERVER_IP}:3000`
    : (import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`);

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
