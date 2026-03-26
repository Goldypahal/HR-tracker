import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Bus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SearchBar: React.FC<{ onSearch: (val: any) => void }> = ({ onSearch }) => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Mock results
    const results = query.length > 0 ? [
        { type: 'bus', label: 'Bus 123 - Chandigarh to Delhi' },
        { type: 'stop', label: 'ISBT Sector 17, Chandigarh' },
        { type: 'stop', label: 'Karnal Bus Stand' },
    ] : [];

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsFocused(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Highlight matching text
    const highlightMatch = (text) => {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'i');
        const parts = text.split(regex);
        return parts.map((part, idx) =>
            regex.test(part) ? <b key={idx} className="text-accent">{part}</b> : part
        );
    };

    return (
        <div className="relative w-full max-w-md mx-auto z-50" ref={ref}>
            <div className={`flex items-center bg-secondary/90 backdrop-blur-md rounded-xl shadow-lg border border-white/10 transition-all duration-300 ${isFocused ? 'ring-2 ring-accent' : ''}`}>
                <Search className="w-5 h-5 text-gray-400 ml-4" />
                <input
                    type="text"
                    placeholder="Search bus, route, or stop..."
                    className="w-full bg-transparent border-none text-white placeholder-gray-400 px-4 py-3 focus:outline-none"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                />
            </div>

            <AnimatePresence>
                {isFocused && results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full left-0 w-full mt-2 bg-secondary/95 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden"
                    >
                        {results.map((result, index) => (
                            <div
                                key={index}
                                className="flex items-center px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/5 last:border-none"
                                onClick={() => onSearch(result)}
                            >
                                {result.type === 'bus' ? (
                                    <Bus className="w-4 h-4 text-accent mr-3" />
                                ) : (
                                    <MapPin className="w-4 h-4 text-success mr-3" />
                                )}
                                <span className="text-sm text-gray-200">{highlightMatch(result.label)}</span>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SearchBar;
