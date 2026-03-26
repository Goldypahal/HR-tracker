import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { HARYANA_LOCATIONS } from '../constants/data';

const CityAutocomplete = ({ label, value, onChange, icon: Icon = MapPin, colorClass = "text-amber-500", placeholder, className = "" }) => {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    const handleSelect = (city: string) => {
        onChange(city);
        setShowSuggestions(false);
    };

    return (
        <div className="relative">
            {label && <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block pl-1">{label}</label>}
            <div className="relative group">
                <div className={`absolute left-0 top-0 bottom-0 flex items-center pl-4 transition-colors group-focus-within:text-blue-500`}>
                  <Icon className={`w-5 h-5 ${colorClass}`} />
                </div>
                <input
                    type="text"
                    value={value}
                    onChange={handleInput}
                    onFocus={() => value && setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder={placeholder}
                    className={`w-full bg-gray-50 dark:bg-slate-800 border-none rounded-xl p-4 pl-12 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${className}`}
                />
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-white/10 rounded-xl shadow-2xl max-h-48 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2 duration-200">
                    {suggestions.map((city) => (
                        <button
                            key={city}
                            type="button"
                            onClick={() => handleSelect(city)}
                            className="w-full text-left px-4 py-3 hover:bg-blue-50 dark:hover:bg-white/5 transition-colors text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white flex items-center gap-3 border-b border-gray-50 dark:border-white/5 last:border-none"
                        >
                            <MapPin size={14} className="text-gray-400" />
                            <span className="font-medium">{city}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CityAutocomplete;
