import React, { useState, useCallback } from 'react';
import TrackingToggle from './TrackingToggle';
import RoutePlanner from './RoutePlanner';
import AdminDashboard from './AdminDashboard';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import { useMapState } from '../context/MapContext';

const HARYANA_CENTER = [29.0588, 76.0856];

const MapView = () => {
    const { setUserLocation } = useMapState();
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
        <div className="w-full h-full relative pointer-events-none">
            {/* TRACKING TOGGLE */}
            <TrackingToggle onModeChange={handleModeSelect} />

            {/* RIGHT PANEL */}
            <div className="absolute top-4 right-4 z-[1000] pointer-events-auto">
                <div className={adminVisible ? 'block' : 'hidden'}>
                    <AdminDashboard />
                </div>
                <div className={!adminVisible ? 'block w-80' : 'hidden'}>
                    <RoutePlanner />
                </div>
            </div>

            {/* LOGIN MODAL */}
            <div className="pointer-events-auto">
                <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
            </div>
        </div>
    );
};

export default MapView;
