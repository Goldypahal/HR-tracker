import React, { useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import TrackingToggle from './TrackingToggle';
import RoutePlanner from './RoutePlanner';
import AdminDashboard from '../pages/AdminDashboard';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import { useMapState } from '../context/MapStateContext';

const HARYANA_CENTER: [number, number] = [29.0588, 76.0856];

const MapView = () => {
    const { userLocation, setUserLocation } = useMapState();
    const [showLogin, setShowLogin] = useState(false);
    const { role, user } = useAuth();

    const handleModeSelect = useCallback((mode) => {
        if (!user) {
            setShowLogin(true);
        }

        if (mode === 'GPS' && 'geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
                () => setUserLocation(HARYANA_CENTER),
                { enableHighAccuracy: true, timeout: 10000 }
            );
        }
    }, [setUserLocation, user]);


    const adminVisible = role === 'admin';

    return (
        <div className="w-full h-full relative">
            <MapContainer
                center={userLocation || HARYANA_CENTER}
                zoom={9}
                style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}
                zoomControl={false}
            >
                {/* Primary Mappls Tiles */}
                <TileLayer
                    url={`https://apis.mappls.com/advancedmaps/v1/${import.meta.env.VITE_MAPMYINDIA_KEY}/style_standard/{z}/{x}/{y}.png`}
                    attribution='&copy; Mappls MapMyIndia'
                    zIndex={10}
                />
                
                {/* Fallback OSM Tiles (Ensures a map shows even if key fails) */}
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap'
                    zIndex={1}
                />
            </MapContainer>

            {/* UI OVERLAYS */}
            <div className="absolute inset-0 z-10 pointer-events-none">
                <div className="pointer-events-auto">
                    <TrackingToggle onModeChange={handleModeSelect} />
                </div>

                <div className="absolute top-4 right-4 pointer-events-auto">
                    <div className={adminVisible ? 'block' : 'hidden'}>
                        <AdminDashboard />
                    </div>
                    <div className={!adminVisible ? 'block w-80' : 'hidden'}>
                        <RoutePlanner />
                    </div>
                </div>

                <div className="pointer-events-auto">
                    <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
                </div>
            </div>
        </div>
    );
};

export default MapView;
