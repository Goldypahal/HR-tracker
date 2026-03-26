import React from 'react';
import { useMapState } from '../context/MapContext';
// @ts-ignore
import { CITY_COORDS } from '../constants/data';
import type { LatLngTuple } from 'leaflet';

const DevLocationSpoofer: React.FC = () => {
    const { setUserLocation } = useMapState();

    return (
        <div className="fixed bottom-4 left-4 z-[3000] bg-black/80 p-2 rounded text-white text-xs border border-white/20 shadow-xl backdrop-blur-sm">
            <label className="block mb-1 font-bold text-amber-500">MOCK GPS (DEV)</label>
            <select
                className="bg-slate-800 border border-slate-600 rounded p-1 w-40 text-white focus:outline-none focus:border-amber-500 transition-colors"
                onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;

                    const [name, coordsStr] = val.split('|');
                    if (coordsStr) {
                        const [lat, lng] = coordsStr.split(',').map(Number);
                        setUserLocation([lat, lng] as LatLngTuple);
                        console.log(`Mocking location to ${name}: ${lat}, ${lng}`);
                    }
                }}
            >
                <option value="">Select Location</option>
                {Object.entries(CITY_COORDS).map(([city, coords]: [string, any]) => (
                    <option key={city} value={`${city}|${coords.lat},${coords.lng}`}>
                        {city}
                    </option>
                ))}
            </select>
            <div className='mt-1 text-[9px] text-gray-400'>
                Select to teleport.
            </div>
        </div>
    );
};

export default DevLocationSpoofer;
