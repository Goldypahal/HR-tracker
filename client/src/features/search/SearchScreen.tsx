import { ArrowRight, Search, MapPin, Bus, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../api/config';
import { useT } from '../../hooks/useT';

export default function SearchScreen() {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [activeInput, setActiveInput] = useState<'from' | 'to' | null>(null);
    const [history, setHistory] = useState<string[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const navigate = useNavigate();
    const { t } = useT();

    useEffect(() => {
        const saved = localStorage.getItem('search_history');
        if (saved) setHistory(JSON.parse(saved) as string[]);
    }, []);

    const fetchSuggestions = async (query: string) => {
        if (!query) {
            setSuggestions([]);
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/schedule/depots`);
            const data = await response.json() as string[];
            const uniqueData = Array.from(new Set(data.map((d: string) => d.toUpperCase())));
            const filtered = uniqueData.filter((d: string) => d.includes(query.toUpperCase())).slice(0, 5);
            setSuggestions(filtered);
        } catch (err) {
            console.error(err);
        }
    };

    const onSearchClick = async () => {
        if (!from || !to) return;
        setIsSearching(true);

        try {
            const res = await fetch(`${API_BASE_URL}/api/routes/planner?source=${from}&destination=${to}`);
            const data = await res.json();

            const newHistory = Array.from(new Set([`${from} → ${to}`, ...history])).slice(0, 3);
            setHistory(newHistory);
            localStorage.setItem('search_history', JSON.stringify(newHistory));

            navigate('/tracking', { state: { route: { from, to, plannedRoutes: data } } });
        } catch (err) {
            console.error("Route planning failed", err);
            navigate('/tracking', { state: { route: { from, to } } });
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col overflow-y-auto custom-scrollbar">
            {/* Hero Section - Minimalist */}
            <div className="pt-20 pb-16 px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-20 h-20 bg-primary rounded-[24px] mx-auto mb-8 flex items-center justify-center shadow-xl shadow-primary/20"
                >
                    <Bus size={40} className="text-white" />
                </motion.div>
                <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">HR Tracker</h1>
                <p className="text-slate-400 font-medium text-sm tracking-wide">MINIMAL • PRECISE • REAL-TIME</p>
            </div>

            {/* Search Card */}
            <div className="px-6 flex-1 -mt-4">
                <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 border border-slate-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
                    <div className="space-y-6 relative">
                        {/* Connecting Line */}
                        <div className="absolute left-[11px] top-12 bottom-12 w-[1px] bg-slate-100 dark:bg-slate-800" />

                        <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-10 mb-2 block">{t('origin')}</label>
                            <div className="flex items-center gap-4">
                                <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center bg-white dark:bg-slate-900 z-10 shrink-0">
                                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                                </div>
                                <input
                                    className="flex-1 bg-slate-50 dark:bg-slate-800 py-4 px-6 rounded-2xl text-slate-800 dark:text-white font-bold placeholder:text-slate-300 outline-none border border-transparent focus:border-primary/10 dark:focus:border-primary/90 focus:bg-white dark:focus:bg-slate-900 transition-all"
                                    placeholder={t('from')}
                                    value={from}
                                    onChange={(e) => {
                                        setFrom(e.target.value);
                                        setActiveInput('from');
                                        fetchSuggestions(e.target.value);
                                    }}
                                />
                            </div>
                            {/* Suggestions for From */}
                            {activeInput === 'from' && suggestions.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute left-10 right-0 mt-2 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl z-50 border border-slate-50 dark:border-slate-800 overflow-hidden"
                                >
                                    {suggestions.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => {
                                                setFrom(s);
                                                setSuggestions([]);
                                                setActiveInput(null);
                                            }}
                                            className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 group transition-colors"
                                        >
                                            <MapPin size={16} className="text-slate-300 group-hover:text-primary" />
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{s}</span>
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </div>

                        <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-10 mb-2 block">{t('destination')}</label>
                            <div className="flex items-center gap-4">
                                <div className="w-6 h-6 rounded-full border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center bg-white dark:bg-slate-900 z-10 shrink-0">
                                    <div className="w-1.5 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full" />
                                </div>
                                <input
                                    className="flex-1 bg-slate-50 dark:bg-slate-800 py-4 px-6 rounded-2xl text-slate-800 dark:text-white font-bold placeholder:text-slate-300 outline-none border border-transparent focus:border-primary/20 dark:focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 transition-all"
                                    placeholder={t('to')}
                                    value={to}
                                    onChange={(e) => {
                                        setTo(e.target.value);
                                        setActiveInput('to');
                                        fetchSuggestions(e.target.value);
                                    }}
                                />
                            </div>
                            {/* Suggestions for To */}
                            {activeInput === 'to' && suggestions.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute left-10 right-0 mt-2 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl z-50 border border-slate-50 dark:border-slate-800 overflow-hidden"
                                >
                                    {suggestions.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => {
                                                setTo(s);
                                                setSuggestions([]);
                                                setActiveInput(null);
                                            }}
                                            className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 group transition-colors"
                                        >
                                            <MapPin size={16} className="text-slate-300 group-hover:text-primary" />
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{s}</span>
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={onSearchClick}
                        disabled={isSearching}
                        className="w-full mt-10 py-5 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-lg shadow-primary/10 hover:bg-primary-hover disabled:opacity-70"
                    >
                        <Search size={20} strokeWidth={3} className={isSearching ? 'animate-spin' : ''} />
                        {isSearching ? t('searching') : t('searchBuses')}
                    </button>
                </div>

                {/* Recent Searches */}
                {history.length > 0 && (
                    <div className="mt-12 px-2 pb-10">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">{t('recent')}</h3>
                        <div className="grid gap-4">
                            {history.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        const [f, t] = item.split(' → ');
                                        setFrom(f);
                                        setTo(t);
                                    }}
                                    className="flex items-center justify-between p-5 rounded-[24px] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-primary/10 dark:hover:border-primary/90 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-primary/5 dark:group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                                            <Navigation size={18} />
                                        </div>
                                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{item}</span>
                                    </div>
                                    <ArrowRight size={16} className="text-slate-300 group-hover:text-primary transition-colors" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
