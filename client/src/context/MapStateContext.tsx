import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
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
    // Enhanced fields from DB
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

export const MapStateProvider = ({ children }: MapStateProviderProps) => {
    const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);
    const [buses, setBuses] = useState<BusData[]>([]);
    const [selectedBus, setSelectedBus] = useState<BusData | null>(null);
    const [isTracking, setIsTracking] = useState(false);
    const [socket, setSocket] = useState<Socket | null>(null);

    // Registry to hold static data from DB (gpsId -> Bus Details)
    const busRegistryRef = useRef<Record<string, any>>({});

    // Filtering State
    const [activeFilter, setActiveFilter] = useState<string | null>(null);

    // Derived state for UI
    const filteredBuses = activeFilter
        ? buses.filter(b =>
            b.routeId.toLowerCase().includes(activeFilter.toLowerCase()) ||
            b.id.toLowerCase().includes(activeFilter.toLowerCase()) ||
            (b.busNo && b.busNo.toLowerCase().includes(activeFilter.toLowerCase()))
        )
        : buses;

    // 0. Fetch Static Data
    useEffect(() => {
        const fetchRegistry = async () => {
            try {
                const response = await fetch('http://localhost:3000/api/buses');
                if (!response.ok) throw new Error('Failed to fetch buses');
                const data = await response.json();

                const registry: Record<string, any> = {};
                data.forEach((b: any) => {
                    // Index by gpsId (which correlates to socket data.id)
                    if (b.gpsId) {
                        registry[b.gpsId] = b;
                    }
                });
                busRegistryRef.current = registry;
                console.log('Bus Registry Loaded:', Object.keys(registry).length, 'buses');
            } catch (err) {
                console.error('Error loading bus registry:', err);
            }
        };

        fetchRegistry();
    }, []);

    // 1. Initialize Socket
    useEffect(() => {
        // Determine socket URL (environment variable or default)
        const socketUrl = 'http://localhost:3000'; // Updated to match backend PORT
        const newSocket = io(socketUrl);

        newSocket.on('connect', () => {
            console.log('Connected to socket server');
        });

        // Backend emits 'bus_location' for a single bus
        newSocket.on('bus_location', (data: any) => {
            // console.log('Received bus update:', data);

            setBuses(prevBuses => {
                const busIndex = prevBuses.findIndex(b => b.id === data.id);

                // Lookup static details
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
                    // Merged Static Fields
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
                } else {
                    return [...prevBuses, newBusData];
                }
            });
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    // 2. Watch User Location & Subscribe to Grid
    useEffect(() => {
        if (!navigator.geolocation) {
            console.warn('Geolocation not supported');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                setUserLocation([lat, lng]);

                // Subscribe to nearby grids
                if (socket && socket.connected) {
                    // Simple grid logic matching backend (0.01 degree)
                    const gridSize = 0.01;
                    const gridLat = Math.floor(lat / gridSize) * gridSize;
                    const gridLng = Math.floor(lng / gridSize) * gridSize;
                    const key = `grid_${gridLat}_${gridLng}`;

                    // Subscribe to current and adjacent
                    socket.emit('subscribe_viewport', [key]);
                }
            },
            (error) => {
                console.error('Error watching location:', error);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [socket]);

    const value = {
        userLocation,
        buses: filteredBuses, // Return filtered list directly
        allBuses: buses,      // specific access if needed
        selectedBus,
        setSelectedBus,
        isTracking,
        setIsTracking,
        socket,
        activeFilter,
        setActiveFilter
    };

    return (
        <MapStateContext.Provider value={value}>
            {children}
        </MapStateContext.Provider>
    );
};
