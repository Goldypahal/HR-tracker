import { Search, Mic, MapPin, BookmarkIcon, Clock, ArrowRight, Bus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useT } from '../../hooks/useT';

export default function HomeScreen() {
    const navigate = useNavigate();
    const { t } = useT();

    const onSearchClick = () => navigate('/search');

    const [recentSearches, setRecentSearches] = useState<any[]>([]);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('search_history');
            if (saved) {
                const parsed = JSON.parse(saved);
                setRecentSearches(parsed.slice(0, 3).map((s: string) => {
                    const [from, to] = s.split(' → ');
                    return { from: from || 'Recent', to: to || 'Search' };
                }));
            }
        } catch (e) {
            console.error('History error', e);
        }
    }, []);

    const quickAccessItems = [
        { id: 'routes', label: 'Routes', icon: Clock, color: 'text-primary' },
        { id: 'nearby', label: 'Nearby', icon: MapPin, color: 'text-accent' },
        { id: 'saved', label: 'Schedule', icon: BookmarkIcon, color: 'text-primary' },
        { id: 'map', label: 'Tracking', icon: Bus, color: 'text-primary-hover' },
    ];

    const popularRoutes = [
        { number: '401', from: 'Gurgaon', to: 'Delhi', eta: '15 min', seats: 12 },
        { number: '22A', from: 'Ambala', to: 'Chandigarh', eta: '25 min', seats: 8 },
        { number: '105', from: 'Rohtak', to: 'Panipat', eta: '10 min', seats: 15 },
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 pb-24 overflow-y-auto custom-scrollbar">
            {/* Minimal Hero */}
            <div className="pt-16 pb-12 px-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-start gap-4"
                >
                    <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20">
                        <Bus size={28} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">HARYANA ROADWAYS</h1>
                        <p className="text-slate-400 font-medium text-sm">Where are you heading today?</p>
                    </div>
                </motion.div>
            </div>

            {/* Main Search Bar */}
            <div className="px-6 mb-12">
                <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={onSearchClick}
                    className="w-full h-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none rounded-2xl px-6 flex items-center gap-4 group transition-all"
                >
                    <Search className="text-slate-300 group-hover:text-primary transition-colors" size={24} />
                    <span className="text-slate-400 font-medium flex-1 text-left">Search Bus Stand or Route</span>
                    <div className="w-10 h-10 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-primary transition-all">
                        <Mic size={18} />
                    </div>
                </motion.button>
            </div>

            {/* Quick Access */}
            <div className="px-6 mb-12">
                <div className="grid grid-cols-4 gap-4">
                    {quickAccessItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.id === 'map' ? '/tracking' : '/search')}
                            className="flex flex-col items-center gap-3 active:scale-95 transition-transform"
                        >
                            <div className="w-16 h-16 bg-white dark:bg-slate-900 border border-slate-50 dark:border-white/5 shadow-sm rounded-2xl flex items-center justify-center text-slate-600 dark:text-slate-300">
                                <item.icon size={24} className={item.color} />
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Live Status Cards */}
            <div className="px-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest pl-2 border-l-4 border-primary">POPULAR ROUTES</h2>
                    <button className="text-[10px] font-bold text-primary uppercase tracking-widest">See All</button>
                </div>

                {popularRoutes.map((route, i) => (
                    <motion.div
                        key={route.number}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-5 bg-white dark:bg-slate-900 border border-slate-50 dark:border-white/10 rounded-3xl shadow-sm hover:shadow-md transition-all group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-50 dark:bg-white/5 rounded-xl flex items-center justify-center text-primary font-bold">
                                    {route.number}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Route Information</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-base font-black text-slate-900 dark:text-white">{route.from}</span>
                                        <ArrowRight size={14} className="text-slate-300" />
                                        <span className="text-base font-black text-slate-900 dark:text-white">{route.to}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-lg font-black text-primary mb-0.5">{route.eta}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{route.seats} Seats Left</p>
                            </div>
                        </div>
                        <button 
                             onClick={() => navigate('/tracking', { state: { route }})}
                             className="w-full py-3 bg-slate-50 dark:bg-white/5 rounded-xl text-slate-400 hover:text-white hover:bg-primary text-[10px] font-bold uppercase tracking-[0.2em] transition-all"
                        >
                            Track Live
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
