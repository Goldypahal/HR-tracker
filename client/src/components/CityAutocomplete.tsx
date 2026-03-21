import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { HARYANA_LOCATIONS } from '../constants/data';

const CityAutocomplete = ({ label, value, onChange, icon: Icon = MapPin, colorClass = "text-amber-500", placeholder }) => {
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const handleInput = (e) => {
        const val = e.target.value;
        onChange(val);

        if (val.length > 0) {
            const filtered = HARYANA_LOCATIONS.filter(city =>
                city.toLowerCase().startsWith(val.toLowerCase())
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const handleSelect = (city) => {
        onChange(city);
        setShowSuggestions(false);
    };

    return (
        <div className="relative">
            {label && <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">{label}</label>}
            <div className="relative">
                <Icon className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${colorClass}`} />
                <input
                    type="text"
                    value={value}
                    onChange={handleInput}
                    onFocus={() => value && setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder={placeholder}
                    className="w-full bg-slate-800 border border-white/5 rounded-xl p-4 pl-12 text-white outline-none focus:border-blue-500 transition-all focus:ring-1 focus:ring-blue-500/50"
                />
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-white/10 rounded-xl shadow-2xl max-h-48 overflow-y-auto custom-scrollbar">
                    {suggestions.map((city) => (
                        <button
                            key={city}
                            onClick={() => handleSelect(city)}
                            className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors text-sm text-gray-300 hover:text-white flex items-center gap-2"
                        >
                            <MapPin size={14} className="opacity-50" />
                            {city}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CityAutocomplete;
