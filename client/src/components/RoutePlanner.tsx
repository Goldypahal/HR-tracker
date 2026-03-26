import React, { useState, useRef } from 'react';
import { MapPin, Navigation, Search, Bus, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { HARYANA_LOCATIONS, BUS_ROUTES_DB, CITY_COORDS } from '../constants/data';
import { useMapState } from '../context/MapContext';

const RoutePlanner = ({ locations = HARYANA_LOCATIONS, routesDB = BUS_ROUTES_DB }) => {
    const { setBusesOnMap, setFocusedLocation, setSelectedRoutePath } = useMapState();
    const [source, setSource] = useState('');
    const [destination, setDestination] = useState('');
    const [suggestions, setSuggestions] = useState({ source: [], destination: [] });
    const [foundBuses, setFoundBuses] = useState([]);

    const debounceTimeout = useRef(null);

    const handleInput = (type, value) => {
        if (type === 'source') setSource(value);
        else setDestination(value);

        clearTimeout(debounceTimeout.current);
        debounceTimeout.current = setTimeout(() => {
            if (value.length === 0) {
                setSuggestions(prev => ({ ...prev, [type]: [] }));
                return;
            }
            const regex = new RegExp(value, 'i');
            const matches = locations.filter(city => regex.test(city));
            setSuggestions(prev => ({ ...prev, [type]: matches }));
        }, 200);
    };

    const selectSuggestion = (type, city) => {
        if (type === 'source') {
            setSource(city);
            setSuggestions(prev => ({ ...prev, source: [] }));
        } else {
            setDestination(city);
            setSuggestions(prev => ({ ...prev, destination: [] }));
        }
    };

    const findBuses = () => {
        const sCity = locations.find(c => c.toLowerCase() === source.toLowerCase());
        const dCity = locations.find(c => c.toLowerCase() === destination.toLowerCase());

        if (!sCity || !dCity) {
            alert('Please select valid locations from the list.');
            return;
        }

        const sCoords = CITY_COORDS[sCity] || CITY_COORDS['Delhi']; // Fallback
        const dCoords = CITY_COORDS[dCity] || CITY_COORDS['Chandigarh']; // Fallback

        // Find existing routes
        let results = routesDB.filter(route =>
            (route.source.toLowerCase() === source.toLowerCase() || route.via.some(v => v.toLowerCase() === source.toLowerCase())) &&
            (route.dest.toLowerCase() === destination.toLowerCase() || route.via.some(v => v.toLowerCase() === destination.toLowerCase()))
        );

        let buses = results.flatMap(r => r.buses.map(b => ({
            ...b,
            route: `${r.source} -> ${r.dest}`,
            currentNextStop: b.currentNextStop || r.dest,
            isSimulated: false
        })));

        // If no buses found, generate simulated buses (Demo Mode)
        if (buses.length === 0) {
            const demoBusCount = Math.floor(Math.random() * 4) + 2; // 2-5 buses
            for (let i = 0; i < demoBusCount; i++) {
                // Linear Interpolation for Demo Location
                const progress = 0.2 + (Math.random() * 0.6); // 20% to 80% along route
                const lat = sCoords.lat + (dCoords.lat - sCoords.lat) * progress;
                const lng = sCoords.lng + (dCoords.lng - sCoords.lng) * progress;

                buses.push({
                    number: `HR-${Math.floor(10 + Math.random() * 89)}-${Math.floor(1000 + Math.random() * 8999)}`,
                    departure: `${Math.floor(Math.random() * 12 + 6)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')} ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
                    lat: lat,
                    lng: lng,
                    currentNextStop: dCity,
                    route: `${sCity} -> ${dCity}`,
                    isSimulated: true
                });
            }
        }

        // Process buses (Assign Type & Price)
        const processedBuses = buses.map((b, idx) => {
            const isAc = b.number.charCodeAt(b.number.length - 1) % 2 === 0; // Deterministic type based on number
            const basePrice = 150 + Math.floor(Math.random() * 100); // Mock base price

            // Define Route Path (Source -> Via -> Dest)
            // Find the original route object to get 'via'
            const originalRoute = results.find(r => r.buses.some(ob => ob.number === b.number));
            const viaCities = originalRoute ? originalRoute.via : [];

            const pathCoords = [];
            if (sCoords) pathCoords.push([sCoords.lat, sCoords.lng]);
            viaCities.forEach(vc => {
                const vcCoords = CITY_COORDS[vc];
                if (vcCoords) pathCoords.push([vcCoords.lat, vcCoords.lng]);
            });
            if (dCoords) pathCoords.push([dCoords.lat, dCoords.lng]);

            // Adjust location if it was an existing bus
            let lat = b.lat;
            let lng = b.lng;

            if (!b.isSimulated) {
                const progress = 0.1 + ((idx * 13) % 80) / 100;
                lat = sCoords.lat + (dCoords.lat - sCoords.lat) * progress;
                lng = sCoords.lng + (dCoords.lng - sCoords.lng) * progress;
            }

            return {
                ...b,
                lat,
                lng,
                type: (isAc ? 'AC' : 'NON-AC') as "AC" | "NON-AC",
                price: isAc ? Math.floor(basePrice * 1.2) : basePrice,
                routePath: pathCoords
            };
        });

        setFoundBuses(processedBuses);
        setBusesOnMap(processedBuses);

        // Default Behavior: Focus top most bus, NO path logic yet (per user request)
        if (processedBuses.length > 0) {
            setFocusedLocation([processedBuses[0].lat, processedBuses[0].lng]);
            setSelectedRoutePath(null); // Ensure no path shown initially
        }
    };


    return (
        <div className="bg-slate-900/95 backdrop-blur-xl p-4 rounded-xl border border-white/10 space-y-4 text-white shadow-2xl">
            <h3 className="text-white font-semibold flex items-center gap-2">
                <Navigation size={18} className="text-amber-500" /> Plan Journey
            </h3>

            <div className="space-y-3">
                {['source', 'destination'].map(type => (
                    <div key={type} className="relative">
                        <div className="absolute left-3 top-3 text-gray-400"><MapPin size={16} /></div>
                        <input
                            type="text"
                            value={type === 'source' ? source : destination}
                            onChange={(e) => handleInput(type, e.target.value)}
                            placeholder={type === 'source' ? 'From (e.g. Hisar)' : 'To (e.g. Gurugram)'}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
                        />
                        <AnimatePresence>
                            {suggestions[type].length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-[1050] max-h-40 overflow-y-auto"
                                >
                                    {suggestions[type].map(city => (
                                        <button
                                            key={city}
                                            onClick={() => selectSuggestion(type, city)}
                                            className="w-full text-left px-4 py-2 text-gray-300 hover:bg-slate-700 hover:text-white text-sm"
                                        >
                                            {(() => {
                                                const searchTerm = type === 'source' ? source : destination;
                                                if (!searchTerm) return city;
                                                const parts = city.split(new RegExp(`(${searchTerm})`, 'gi'));
                                                return parts.map((part, i) =>
                                                    part.toLowerCase() === searchTerm.toLowerCase() ? (
                                                        <b key={i} className="text-amber-500">{part}</b>
                                                    ) : part
                                                );
                                            })()}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}

                <button
                    onClick={findBuses}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <Search size={16} /> Find Buses
                </button>
            </div>

            <AnimatePresence mode="wait">
                {foundBuses.length > 0 && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 border-t border-white/10 pt-4"
                    >
                        <h4 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Available Buses</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                            {foundBuses.map((bus, idx) => (
                                <motion.div
                                    key={bus.number}
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="group relative overflow-hidden bg-slate-800/50 p-3 rounded-lg border border-white/5 hover:bg-slate-800 hover:border-amber-500/30 transition-all cursor-pointer"
                                    onClick={() => {
                                        setFocusedLocation([bus.lat, bus.lng]);
                                        setSelectedRoutePath(bus.routePath);
                                    }}
                                >
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-emerald-500/10 rounded-lg group-hover:scale-110 transition-transform">
                                                <Bus size={18} className="text-emerald-400 group-hover:animate-pulse" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white flex items-center gap-2">
                                                    {bus.number}
                                                    <span className={`text-[10px] px-1.5 rounded font-bold italic ${bus.type === 'AC' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                        {bus.type}
                                                    </span>
                                                    <span className="text-[10px] bg-white/10 px-1.5 rounded font-normal text-gray-400 italic">Rs. {bus.price}</span>
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Clock size={10} className="text-amber-500" />
                                                    <p className="text-[10px] text-gray-300 font-medium">Departs: {bus.departure}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 justify-end mb-1">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                                </span>
                                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-tighter">On Route</span>
                                            </div>
                                            <p className="text-[9px] text-gray-500 truncate max-w-[100px]">{bus.route}</p>
                                        </div>
                                    </div>

                                    {/* Subtle live track animation */}
                                    <div className="absolute bottom-0 left-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent w-full">
                                        <motion.div
                                            animate={{ x: ['-100%', '100%'] }}
                                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                            className="h-full w-20 bg-emerald-400/50"
                                        />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RoutePlanner;
