import { createContext, useContext, useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL, SOCKET_URL } from '../api/config';
import { fetchWithTimeout } from '../api/utils';
import type { LatLngTuple } from 'leaflet';

// Define types
export interface BusData {
    id: string;
    routeId: string;
    position: LatLngTuple;
    speed: number;
    passengers: number;
    lastUpdate: Date;
    type?: 'AC' | 'NON-AC';
    nextStop?: string;
    eta?: string;
    busNo?: string;
    source?: string;
    destination?: string;
    via?: string;
    depot?: string;
    status?: string;
}

interface MapStateContextType {
    userLocation: LatLngTuple | null;
    buses: BusData[];
    allBuses?: BusData[]; // Raw list
    selectedBus: BusData | null;
    setSelectedBus: (bus: BusData | null) => void;
    isTracking: boolean;
    setIsTracking: (tracking: boolean) => void;
    socket: Socket | null;
    activeFilter: string | null;
    setActiveFilter: (filter: string | null) => void;
    routeFilter: { from: string; to: string } | null;
    setRouteFilter: (filter: { from: string; to: string } | null) => void;
    setUserLocation: (loc: LatLngTuple | null) => void;
    locationError: string | null;
}

const MapStateContext = createContext<MapStateContextType | undefined>(undefined);

export const useMapState = () => {
    const context = useContext(MapStateContext);
    if (!context) {
        throw new Error('useMapState must be used within a MapStateProvider');
    }
    return context;
};

interface MapStateProviderProps {
    children: ReactNode;
}

export function MapStateProvider({ children }: MapStateProviderProps): any {
    const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);
    const [buses, setBuses] = useState<BusData[]>([]);
    const [selectedBus, setSelectedBus] = useState<BusData | null>(null);
    const [isTracking, setIsTracking] = useState(false);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Registry to hold static data from DB
    const busRegistryRef = useRef<Record<string, any>>({});
    const [activeFilter, setActiveFilter] = useState<string | null>(null);
    const [routeFilter, setRouteFilter] = useState<{ from: string; to: string } | null>(null);

    // Derived state for UI - Memoized to prevent recalculation on every render
    const filteredBuses = useMemo(() => {
        return buses.filter(b => {
            if (routeFilter) {
                const matchesSource = !routeFilter.from || (b.source && b.source.toLowerCase().includes(routeFilter.from.toLowerCase()));
                const matchesDest = !routeFilter.to || (b.destination && b.destination.toLowerCase().includes(routeFilter.to.toLowerCase()));
                if (!matchesSource || !matchesDest) return false;
            }

            if (activeFilter) {
                const search = activeFilter.toLowerCase();
                return (
                    b.routeId.toLowerCase().includes(search) ||
                    b.id.toLowerCase().includes(search) ||
                    (b.busNo && b.busNo.toLowerCase().includes(search)) ||
                    (b.source && b.source.toLowerCase().includes(search)) ||
                    (b.destination && b.destination.toLowerCase().includes(search))
                );
            }
            return true;
        });
    }, [buses, activeFilter, routeFilter]);

    // 0. Combined Initial Setup (Fetch Registry + Socket)
    useEffect(() => {
        let isActive = true;
        
        const fetchRegistry = async () => {
            try {
                const response = await fetchWithTimeout(`${API_BASE_URL}/api/buses`, { timeout: 10000 });
                if (!response.ok) throw new Error('Failed to fetch buses');
                const data = await response.json();
                const registry: Record<string, any> = {};
                data.forEach((b: any) => { if (b.gpsId) registry[b.gpsId] = b; });
                if (isActive) {
                    busRegistryRef.current = registry;
                    console.log('[MapState] Bus Registry Loaded:', Object.keys(registry).length);
                }
            } catch (err) {
                if (isActive) console.error('[MapState] Error loading registry:', err);
            }
        };

        const newSocket = io(SOCKET_URL, {
            timeout: 10000,
            reconnectionAttempts: 3,
            transports: ['websocket']
        });

        newSocket.on('connect', () => {
            if (!isActive) return;
            console.warn('[MapState] Connected to Socket.IO! ID:', newSocket.id);
            setSocket(newSocket);
        });

        newSocket.on('bus_location', (data: any) => {
            if (!isActive) return;
            setBuses(prevBuses => {
                const busIndex = prevBuses.findIndex(b => b.id === data.id);
                const staticDetails = busRegistryRef.current[data.id] || {};

                const newBusData: BusData = {
                    id: data.id,
                    routeId: staticDetails.busNo || data.routeId || (busIndex >= 0 ? prevBuses[busIndex].routeId : 'Unknown'),
                    position: [data.lat, data.lng],
                    speed: data.speed || 0,
                    passengers: data.passengers || 0,
                    lastUpdate: new Date(),
                    type: data.type,
                    nextStop: data.nextStop,
                    eta: data.eta,
                    busNo: staticDetails.busNo,
                    source: staticDetails.from,
                    destination: staticDetails.to,
                    via: staticDetails.via,
                    depot: staticDetails.depot,
                    status: staticDetails.status
                };

                if (busIndex >= 0) {
                    const updated = [...prevBuses];
                    updated[busIndex] = newBusData;
                    return updated;
                }
                return [...prevBuses, newBusData];
            });
        });

        fetchRegistry();

        return () => {
            isActive = false;
            newSocket.disconnect();
            setSocket(null);
            console.warn('[MapState] Socket Disconnected and Cleaning up');
        };
    }, []);

    // 1. Geolocation Watch
    useEffect(() => {
        if (!navigator.geolocation) return;

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                setUserLocation([lat, lng]);

                if (socket?.connected) {
                    const gridSize = 0.01;
                    const gridLat = Math.floor(lat / gridSize) * gridSize;
                    const gridLng = Math.floor(lng / gridSize) * gridSize;
                    socket.emit('subscribe_viewport', [`grid_${gridLat}_${gridLng}`]);
                }
            },
            (error) => {
                console.error('[MapState] Geolocation error:', error.message);
                if (error.code === error.PERMISSION_DENIED) {
                    setLocationError('permission_denied');
                } else if (error.code === error.POSITION_UNAVAILABLE || error.code === error.TIMEOUT) {
                    setLocationError('unavailable');
                    // Fallback for emulator
                    setUserLocation([28.4595, 77.0266]);
                }
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [socket]);

    // 2. Memoized Context Value - CRITICAL for performance
    const value = useMemo(() => ({
        userLocation,
        buses: filteredBuses,
        allBuses: buses,
        selectedBus,
        setSelectedBus,
        isTracking,
        setIsTracking,
        socket,
        activeFilter,
        setActiveFilter,
        routeFilter,
        setRouteFilter,
        setUserLocation,
        locationError
    }), [userLocation, filteredBuses, buses, selectedBus, isTracking, socket, activeFilter, routeFilter, locationError]);

    return (
        <MapStateContext.Provider value={value}>
            {children}
        </MapStateContext.Provider>
    );
};
