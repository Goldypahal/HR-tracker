import React, { useState } from 'react';
import { Map, Search, MapPin, Navigation, ArrowLeft, Crosshair } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { HARYANA_LOCATIONS, CITY_COORDS } from '../constants/data';
import { useNavigate } from 'react-router-dom';

const BusStopPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [nearestStop, setNearestStop] = useState(null);

    const filtered = HARYANA_LOCATIONS.filter(loc =>
        loc.toLowerCase().includes(search.toLowerCase())
    );

    const findNearestStop = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        navigator.geolocation.getCurrentPosition((position) => {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;

            let minDistance = Infinity;
            let closest = null;

            // Simple distance calculation (Euclidean for speed, close enough for small distances)
            for (const city of HARYANA_LOCATIONS) {
                const coords = CITY_COORDS[city];
                if (coords) {
                    const dist = Math.sqrt(
                        Math.pow(coords.lat - userLat, 2) + Math.pow(coords.lng - userLng, 2)
                    );
                    if (dist < minDistance) {
                        minDistance = dist;
                        closest = city;
                    }
                }
            }

            if (closest) {
                setNearestStop(closest);
                setSearch(closest);
                alert(`Nearest Bus Stand found: ${closest}`);
            } else {
                alert('Could not determine nearest bus stand.');
            }
        }, (err) => {
            alert('Unable to retrieve your location');
            console.error(err);
        });
    };


    return (
        <div className="relative w-full h-full bg-slate-950/80 backdrop-blur-xl p-8 overflow-y-auto pt-20 pointer-events-auto flex flex-col">
            <div className="max-w-4xl mx-auto space-y-8 flex-1 w-full">
                <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                    <button
                        onClick={() => navigate('/')}
                        className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <ArrowLeft size={20} className="text-white" />
                    </button>
                    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500">
                        <Map size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">{t('bus_stops')}</h1>
                        <p className="text-gray-400">All authorized Haryana Roadways terminals</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search for a city or terminal..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white outline-none focus:border-emerald-500 transition-all shadow-xl"
                        />
                    </div>
                    <button
                        onClick={findNearestStop}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-4 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                        <Crosshair size={20} />
                        Find Nearest
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map(stop => (
                        <div key={stop} className="bg-slate-900/50 border border-white/5 p-4 rounded-2xl flex items-center gap-3 hover:bg-slate-900 transition-all hover:scale-[1.02] cursor-pointer group">
                            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                <MapPin size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white">{stop} General Stand</h3>
                                <p className="text-[10px] text-gray-500 flex items-center gap-1">
                                    <Navigation size={10} /> Authorized Terminal
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BusStopPage;
