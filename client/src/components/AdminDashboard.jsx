import React, { useState, useCallback } from 'react';
import { Plus, Trash2, Bus, Clock, Navigation, MapPin } from 'lucide-react';
import { HARYANA_LOCATIONS, BUS_ROUTES_DB } from '../constants/data';

/* ---------------- CONSTANTS ---------------- */

// Flattening BUS_ROUTES_DB into a list for Admin usage
const INITIAL_BUSES = BUS_ROUTES_DB.flatMap((route, routeIdx) =>
    route.buses.map((bus, busIdx) => ({
        id: `${routeIdx}-${busIdx}`,
        busNo: bus.number,
        gpsId: `GPS-${routeIdx}${busIdx}`,
        from: route.source,
        to: route.dest,
        via: route.via.join(', '),
        time: bus.departure,
        depot: route.source,
        status: 'Active'
    }))
).slice(0, 10); // Limiting to top 10 for initial UI performance, or just show all if desired.

/* ---------------- COMPONENT ---------------- */

const AdminDashboard = () => {
    const [buses, setBuses] = useState([]);

    // Fetch Buses on Load
    React.useEffect(() => {
        fetch('http://localhost:3000/api/buses')
            .then(res => res.json())
            .then(data => setBuses(data))
            .catch(err => console.error("Failed to load buses", err));
    }, []);

    // Form state
    const [busNo, setBusNo] = useState('');
    const [gpsId, setGpsId] = useState('');
    const [source, setSource] = useState('');
    const [dest, setDest] = useState('');
    const [via, setVia] = useState('');
    const [time, setTime] = useState('');
    const [depot, setDepot] = useState('');

    const [suggestions, setSuggestions] = useState({ source: [], dest: [], via: [] });

    /* ---------------- AUTOCOMPLETE ---------------- */

    const handleLocationInput = (field, value) => {
        const setters = { source: setSource, dest: setDest, via: setVia };
        setters[field](value);

        if (!value) {
            setSuggestions(prev => ({ ...prev, [field]: [] }));
            return;
        }

        const matches = HARYANA_LOCATIONS
            .filter(loc => loc.toLowerCase().includes(value.toLowerCase()))
            .slice(0, 6);

        setSuggestions(prev => ({ ...prev, [field]: matches }));
    };

    const selectSuggestion = (field, value) => {
        const setters = { source: setSource, dest: setDest, via: setVia };
        setters[field](value);
        setSuggestions(prev => ({ ...prev, [field]: [] }));
    };

    /* ---------------- ADD BUS ---------------- */

    const addBus = async (e) => {
        e.preventDefault();

        if (!source || !gpsId || !time) {
            alert('Source, GPS ID, and Departure Time are compulsory.');
            return;
        }

        const newBus = {
            id: Date.now().toString(),
            busNo: busNo || 'N/A',
            gpsId,
            from: source,
            to: dest || 'Flexible',
            via: via || 'Direct',
            time: time,
            depot: depot || 'General',
            status: 'Active'
        };

        try {
            const res = await fetch('http://localhost:3000/api/buses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBus)
            });

            if (res.ok) {
                setBuses(prev => [...prev, newBus]);
                // Reset
                setBusNo('');
                setGpsId('');
                setSource('');
                setDest('');
                setVia('');
                setTime('');
                setDepot('');
            } else {
                alert("Failed to save bus to server");
            }

        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    };

    /* ---------------- REMOVE BUS ---------------- */

    const removeBus = useCallback(async (id) => {
        if (confirm('Delete this bus?')) {
            try {
                const res = await fetch(`http://localhost:3000/api/buses/${id}`, { method: 'DELETE' });
                if (res.ok) {
                    setBuses(prev => prev.filter(b => b.id !== id));
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    /* ---------------- RENDER ---------------- */

    return (
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl w-full max-w-2xl text-white h-[80vh] flex flex-col">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Bus className="text-red-500" /> Fleet Management
            </h2>

            <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-hide">

                {/* ADD BUS */}
                <form onSubmit={addBus} className="bg-slate-800/50 p-4 rounded-xl space-y-4 border border-white/5">
                    <h3 className="text-sm font-semibold text-amber-500 flex items-center gap-2">
                        <Plus size={14} /> Add New Bus
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                        {/* Compulsory Fields */}
                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">GPS ID *</label>
                            <input value={gpsId} onChange={e => setGpsId(e.target.value)} placeholder="GPS-XXXX" className="input-field" required />
                        </div>
                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">Departure Time *</label>
                            <input type="time" value={time} onChange={e => setTime(e.target.value)} className="input-field" required />
                        </div>

                        <div className="col-span-2">
                            <label className="text-[10px] text-gray-400 mb-1 block">From (Source) *</label>
                            <LocationInput label="source" value={source} onChange={handleLocationInput} suggestions={suggestions.source} onSelect={selectSuggestion} required />
                        </div>

                        {/* Optional Fields */}
                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">Bus Number</label>
                            <input value={busNo} onChange={e => setBusNo(e.target.value)} placeholder="Bus No" className="input-field" />
                        </div>
                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">Depot</label>
                            <input value={depot} onChange={e => setDepot(e.target.value)} placeholder="Depot Name" className="input-field" />
                        </div>

                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">To (Destination)</label>
                            <LocationInput label="dest" value={dest} onChange={handleLocationInput} suggestions={suggestions.dest} onSelect={selectSuggestion} />
                        </div>
                        <div className="col-span-1">
                            <label className="text-[10px] text-gray-400 mb-1 block">Via</label>
                            <LocationInput label="via" value={via} onChange={handleLocationInput} suggestions={suggestions.via} onSelect={selectSuggestion} />
                        </div>
                    </div>

                    <button className="w-full bg-red-600 hover:bg-red-700 py-3 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-[0.98]">
                        Registry Bus to System
                    </button>
                </form>

                {/* BUS LIST */}
                <div className="space-y-3">
                    <h3 className="text-sm text-gray-400 flex justify-between items-center">
                        Registry List <span>{buses.length} Units</span>
                    </h3>

                    {buses.length === 0 && (
                        <div className="text-center py-10 opacity-30">
                            <Bus size={48} className="mx-auto mb-2" />
                            <p className="text-xs">No buses registered</p>
                        </div>
                    )}

                    {buses.map(bus => (
                        <div key={bus.id} className="bg-slate-900 border border-white/5 p-4 rounded-xl flex justify-between items-start hover:border-red-500/30 transition-colors">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="bg-red-500/10 text-red-500 text-[10px] px-2 py-0.5 rounded font-bold">{bus.busNo}</span>
                                    <p className="font-bold text-sm">{bus.from} → {bus.to}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                    <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin size={10} /> Via: {bus.via}</p>
                                    <p className="text-[10px] text-gray-400 flex items-center gap-1"><Clock size={10} /> {bus.time}</p>
                                    <p className="text-[10px] text-gray-400">GPS: {bus.gpsId}</p>
                                    <p className="text-[10px] text-gray-400">Depot: {bus.depot}</p>
                                </div>
                            </div>

                            <button onClick={() => removeBus(bus.id)} className="text-gray-600 hover:text-red-500 p-2 transition-colors">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

/* ---------------- HELPER COMPONENT ---------------- */

const LocationInput = ({ label, value, onChange, suggestions, onSelect, required }) => (
    <div className="relative">
        <input
            value={value}
            onChange={e => onChange(label, e.target.value)}
            placeholder={label === 'dest' ? 'Destination' : label === 'via' ? 'Via (Optional)' : 'Source'}
            className="input-field w-full"
            required={required}
        />
        {suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-slate-800 border border-slate-700 rounded-lg mt-1 z-[2000] max-h-40 overflow-y-auto shadow-2xl">
                {suggestions.map(item => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => onSelect(label, item)}
                        className="block w-full text-left px-3 py-2 text-xs hover:bg-slate-700 border-b border-white/5 last:border-0"
                    >
                        {(() => {
                            if (!value) return item;
                            const parts = item.split(new RegExp(`(${value})`, 'gi'));
                            return parts.map((part, i) =>
                                part.toLowerCase() === value.toLowerCase() ? (
                                    <b key={i} className="text-amber-500">{part}</b>
                                ) : part
                            );
                        })()}
                    </button>
                ))}
            </div>
        )}
    </div>
);


export default React.memo(AdminDashboard);
