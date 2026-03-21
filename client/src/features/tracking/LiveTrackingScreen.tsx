import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useMapState, type BusData } from '../../context/MapStateContext';
import { ArrowLeft, Navigation, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import BusMarker from '../../components/BusMarker';
import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../api/config';
import { fetchWithTimeout } from '../../api/utils';
import { motion } from 'framer-motion';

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
    const location = useLocation();
    const { userLocation, buses, activeFilter, setActiveFilter, setRouteFilter } = useMapState();
    const [scheduledBuses, setScheduledBuses] = useState<any[]>([]);
    const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
    const [selectedBusId, setSelectedBusId] = useState<string | null>(null);

    const onBack = () => {
        navigate(-1);
        setActiveFilter(null);
        setRouteFilter(null);
    };

    useEffect(() => {
        let routeData = location.state?.route;

        if (routeData) {
            // Save to localStorage with timestamp
            localStorage.setItem('lastActiveRoute', JSON.stringify({
                data: routeData,
                timestamp: Date.now()
            }));
        } else {
            // Recover from localStorage if state was lost
            const saved = localStorage.getItem('lastActiveRoute');
            if (saved) {
                const parsed = JSON.parse(saved);
                // 10 minutes expiry = 600000 ms
                if (Date.now() - parsed.timestamp < 600000) {
                    routeData = parsed.data;
                } else {
                    localStorage.removeItem('lastActiveRoute');
                }
            }
        }

        if (routeData) {
            const { from, to, plannedRoutes } = routeData;
            setRouteFilter({ from, to });

            if (plannedRoutes && plannedRoutes.directRoutes?.length > 0) {
                // We have exact direct routes from planner
                setScheduledBuses(plannedRoutes.directRoutes);
            } else if (plannedRoutes && plannedRoutes.connectingRoutes?.length > 0) {
                // We have connecting routes
                const formattedConnections = plannedRoutes.connectingRoutes.map((conn: any) => ({
                    id: `conn-${conn.leg1_id}-${conn.leg2_id}`,
                    operator: 'Connecting',
                    source: conn.origin,
                    destination: conn.final_destination,
                    departure_time: conn.leg1_time,
                    service_type: conn.type,
                    via: `Transfer at ${conn.transfer_station} (${conn.leg2_time})`
                }));
                setScheduledBuses(formattedConnections);
            } else {
                fetchSchedules(from, to);
            }
        }
    }, [location.state, setRouteFilter]);

    const fetchSchedules = async (from: string, to: string) => {
        setIsLoadingSchedules(true);
        try {
            const params = new URLSearchParams({ source: from, destination: to });
            const response = await fetchWithTimeout(`${API_BASE_URL}/api/schedule?${params.toString()}`, { timeout: 5000 });
            if (response.ok) {
                const data = await response.json();
                setScheduledBuses(data);
            }
        } catch (err) {
            console.error('Error fetching fallback schedules:', err);
        } finally {
            setIsLoadingSchedules(false);
        }
    };

    const allBusesOnTrack = [
        ...buses.map(b => ({ ...b, isLive: true })),
        ...scheduledBuses
            .filter(s => !buses.some(b => b.busNo === s.operator || b.routeId === s.operator))
            .map(s => ({
                id: `sch-${s.id}`,
                routeId: s.operator,
                busNo: s.operator,
                source: s.source,
                destination: s.destination,
                departureTime: s.departure_time,
                type: s.service_type,
                isLive: false,
                via: s.via
            }))
    ];

    const selectedBus = allBusesOnTrack.find(b => b.id === selectedBusId) || allBusesOnTrack[0];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
            {/* Map Area */}
            <div className="relative h-[45vh] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                {/* Header Overlay */}
                <div className="absolute top-0 left-0 right-0 z-[1000] p-4 pointer-events-none flex items-center justify-between">
                    <button
                        onClick={onBack}
                        className="p-3 bg-white dark:bg-slate-900 shadow-sm rounded-full text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-accent transition-colors pointer-events-auto border border-slate-200 dark:border-slate-800 active:scale-95"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div className="pointer-events-auto flex items-center gap-2 bg-white dark:bg-slate-900 shadow-sm px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Search</span>
                        <input
                            className="bg-transparent text-slate-900 dark:text-white text-sm outline-none w-32 font-medium"
                            placeholder="Bus No..."
                            value={activeFilter || ''}
                            onChange={(e) => setActiveFilter(e.target.value)}
                        />
                    </div>
                </div>

                <MapContainer
                    center={userLocation || [28.4595, 77.0266]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                >
                    {/* PHASE 2: Budget Optimization using MapMyIndia for 2M+ users */}
                    <TileLayer
                        url={`https://apis.mapmyindia.com/advancedmaps/v1/${import.meta.env.VITE_MAPMYINDIA_KEY || 'YOUR_KEY'}/style_mono/{z}/{x}/{y}.png`}
                        attribution='&copy; <a href="https://www.mapmyindia.com/api/advanced-maps/doc/raster-tile-api">MapMyIndia</a>'
                    />

                    {buses.map(bus => (
                        <BusMarker
                            key={bus.id}
                            bus={bus}
                            onClick={(b: BusData) => setSelectedBusId(b.id)}
                            isHighlighted={selectedBusId === bus.id}
                        />
                    ))}

                    {userLocation && (
                        <Marker position={userLocation}>
                            <Popup>You are here</Popup>
                        </Marker>
                    )}
                </MapContainer>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-white dark:bg-slate-900 rounded-t-[40px] -mt-8 relative z-20 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden border-t dark:border-slate-800">
                <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto my-5 shrink-0" />

                <div className="flex-1 overflow-y-auto px-6 pb-20 custom-scrollbar">
                    {/* Selected Bus - Minimalist View */}
                    {selectedBus ? (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={selectedBus.id}
                            className="pt-2"
                        >
                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-20 h-20 bg-primary/5 dark:bg-primary/20 rounded-3xl flex items-center justify-center border border-primary/10 dark:border-primary/30 shrink-0 shadow-sm">
                                    <div className="text-primary dark:text-accent font-black text-2xl tracking-tighter">
                                        {selectedBus.routeId?.substring(0, 2).toUpperCase() || 'HR'}
                                    </div>
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight mb-2 truncate">
                                        {selectedBus.source} <span className="text-slate-400 dark:text-slate-600 font-light mx-1">→</span> {selectedBus.destination}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${selectedBus.isLive ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                                            {selectedBus.isLive && <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                                            {selectedBus.isLive ? 'Live Track' : 'Scheduled'}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-full">
                                            {selectedBus.type || 'Ordinary'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex flex-col gap-1">
                                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Departure</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-white">
                                        {(selectedBus as any).departureTime || 'Available'}
                                    </p>
                                </div>
                                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex flex-col gap-1">
                                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Registry</p>
                                    <p className="text-lg font-bold text-slate-800 dark:text-white truncate">{selectedBus.routeId}</p>
                                </div>
                            </div>

                            {selectedBus.via && (
                                <div className="mb-8 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
                                    <div className="flex items-center gap-2 mb-3">
                                        <MapPin size={12} className="text-primary" />
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Via Transit Points</h4>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                        {selectedBus.via}
                                    </p>
                                </div>
                            )}

                            <button className="w-full py-5 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/20 active:scale-[0.98] transition-all hover:bg-primary-hover">
                                <Navigation size={18} strokeWidth={3} />
                                Start Live Tracking
                            </button>
                        </motion.div>
                    ) : (
                        <div className="py-20 text-center">
                            {isLoadingSchedules ? (
                                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                            ) : (
                                <p className="text-slate-400 font-medium">No active buses on this route</p>
                            )}
                        </div>
                    )}

                    {/* Upcoming List */}
                    {allBusesOnTrack.length > 0 && (
                        <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Upcoming in this Track</h4>
                            <div className="space-y-3">
                                {allBusesOnTrack.map((bus) => (
                                    <button
                                        key={bus.id}
                                        onClick={() => setSelectedBusId(bus.id)}
                                        className={`w-full p-5 flex items-center gap-5 rounded-[28px] border transition-all text-left ${selectedBusId === bus.id ? 'border-primary bg-primary/5 dark:bg-primary/20 ring-1 ring-primary/20' : 'border-slate-50 dark:border-slate-800/50 dark:bg-slate-800/30 hover:border-primary/20 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${selectedBusId === bus.id ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700'}`}>
                                            <div className="font-bold text-sm">{bus.isLive ? '●' : '🕒'}</div>
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className={`text-base font-bold truncate mb-0.5 ${selectedBusId === bus.id ? 'text-slate-900 dark:text-slate-200' : 'text-slate-800 dark:text-slate-200'}`}>
                                                {bus.isLive ? 'Live now' : (bus as any).departureTime}
                                            </p>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest truncate">{bus.routeId}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-xs font-black text-primary uppercase tracking-widest mb-0.5">{bus.type?.split(' ')[0]}</div>
                                            <div className="text-[10px] text-slate-400 font-medium">{bus.via?.split(',')[0]}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
