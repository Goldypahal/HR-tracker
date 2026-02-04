import { createContext, useContext } from 'react';
import type { LatLngTuple } from 'leaflet';

export interface BusData {
    number: string;
    lat: number;
    lng: number;
    departure: string;
    route: string; // "Source -> Dest"
    currentNextStop?: string;
    speed?: number;
    type?: 'AC' | 'NON-AC';
    price?: number;
}

interface MapStateContextType {
    userLocation: LatLngTuple | null;
    setUserLocation: (loc: LatLngTuple | null) => void;
    busesOnMap: BusData[];
    setBusesOnMap: (buses: BusData[]) => void;
    focusedLocation: LatLngTuple | null;
    setFocusedLocation: (loc: LatLngTuple | null) => void;
    selectedRoutePath: LatLngTuple[] | null;
    setSelectedRoutePath: (path: LatLngTuple[] | null) => void;
}

export const MapStateContext = createContext<MapStateContextType>({
    userLocation: null,
    setUserLocation: () => { },
    busesOnMap: [],
    setBusesOnMap: () => { },
    focusedLocation: null,
    setFocusedLocation: () => { },
    selectedRoutePath: null,
    setSelectedRoutePath: () => { },
});

export const useMapState = () => useContext(MapStateContext);
