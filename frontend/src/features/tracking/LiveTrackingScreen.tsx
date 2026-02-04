import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useMapState } from '../../context/MapStateContext';
import { ArrowLeft, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import BusMarker from '../../components/BusMarker';
import { useEffect } from 'react';

// Fix Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export function LiveTrackingScreen() {
    const navigate = useNavigate();
    const onBack = () => {
        navigate(-1);
        setActiveFilter(null); // Clear filter on exit
    };

    const { userLocation, buses, activeFilter, setActiveFilter } = useMapState();

    // Example mock logic: Auto-filter if a route param existed, or just demo filtering
    // In a real app, this might come from the 'route-details' selection
    useEffect(() => {
        // demo: ensure we see something if filter is empty, or keep it strict
    }, []);

    const stops = [
        { name: 'Cyber City', time: 'Departed', status: 'completed' },
        { name: 'IFFCO Chowk', time: 'Departed', status: 'completed' },
        { name: 'MG Road', time: 'Current', status: 'current' },
        { name: 'Rajiv Chowk', time: '5 min', status: 'upcoming' },
        { name: 'Kashmere Gate', time: '12 min', status: 'upcoming' },
        { name: 'ISBT Delhi', time: '18 min', status: 'upcoming' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col">
            {/* Map Area */}
            <div className="relative h-[65vh] bg-slate-900">
                {/* Header */}
                <div className="absolute top-0 left-0 right-0 z-[1000] p-6 pt-8 pointer-events-none flex items-start justify-between">
                    <button
                        onClick={onBack}
                        className="p-3 bg-slate-900/80 backdrop-blur-md rounded-full text-white hover:bg-slate-800 transition-colors pointer-events-auto border border-white/10"
                    >
                        <ArrowLeft size={24} />
                    </button>

                    {/* Quick Filter Toggle (Demo) */}
                    <div className="pointer-events-auto flex items-center gap-2 bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-white/10">
                        <span className="text-xs text-slate-400 pl-2">Filter:</span>
                        <input
                            className="bg-transparent text-white text-sm outline-none w-24"
                            placeholder="Route/Bus..."
                            value={activeFilter || ''}
                            onChange={(e) => setActiveFilter(e.target.value)}
                        />
                    </div>
                </div>

                <MapContainer
                    center={userLocation || [28.4595, 77.0266]} // Default to Gurgaon
                    zoom={13}
                    style={{ height: '100%', width: '100%', background: '#0f172a' }}
                    zoomControl={false}
                >
                    <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    />

                    {buses.map(bus => (
                        <BusMarker
                            key={bus.id}
                            bus={bus}
                            onClick={(b) => console.log('Selected', b)}
                        />
                    ))}

                    {userLocation && (
                        <Marker position={userLocation}>
                            <Popup>You are here</Popup>
                        </Marker>
                    )}
                </MapContainer>
            </div>

            {/* Bottom Sheet Info */}
            <div className="flex-1 glass-panel rounded-t-3xl -mt-8 shadow-2xl relative z-20 p-6 border-t border-white/10">
                {/* Handle */}
                <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-6" />

                {/* Bus Info Header -- Showing First Bus Info or Placeholder */}
                {buses.length > 0 ? (
                    <div className="mb-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20"
                                style={{ transform: 'rotate(-3deg)' }}>
                                <span className="text-3xl font-bold text-white font-mono">
                                    {buses[0].routeId.replace(/\D/g, '') || 'BUS'}
                                </span>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-white mb-1">
                                    Route {buses[0].routeId}
                                </h3>
                                <p className="text-sm text-slate-400">{buses[0].type || 'Standard'} • {buses[0].speed.toFixed(0)} km/h</p>
                            </div>
                        </div>

                        {/* ETA */}
                        <div className="bg-slate-800/50 rounded-2xl p-4 border border-white/5 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-slate-400 mb-0.5">Next Stop</p>
                                <p className="text-sm font-semibold text-white">Rajiv Chowk</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400 mb-0.5">ETA</p>
                                <p className="text-xl font-bold text-emerald-400">5 min</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mb-6 text-center text-slate-500 py-8">
                        <p>No buses found matching "{activeFilter}"</p>
                        <p className="text-xs mt-2 opacity-60">Try clearing the filter or check connections.</p>
                    </div>
                )}


                {/* List (Only show if bus selected) */}
                {buses.length > 0 && (
                    <div className="flex gap-3">
                        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-colors shadow-lg shadow-blue-600/20">
                            <Navigation size={18} />
                            Navigate
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
