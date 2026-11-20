import { Search, Mic, MapPin, BookmarkIcon, Clock, ArrowRight, Bus, BookOpen, Calendar, CreditCard, AlertCircle, HelpCircle } from 'lucide-react';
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
        { id: 'tracking', label: 'Tracking', icon: Bus, color: 'text-blue-500', path: '/tracking' },
        { id: 'search', label: 'Find Bus', icon: Search, color: 'text-amber-500', path: '/search' },
        { id: 'booking', label: 'Tickets', icon: BookOpen, color: 'text-emerald-500', path: '/booking' },
        { id: 'schedule', label: 'Timetable', icon: Calendar, color: 'text-indigo-500', path: '/schedule' },
    ];

    const secondaryActions = [
        { id: 'fare', label: 'Fare Calc', icon: CreditCard, color: 'text-orange-500', path: '/fare' },
        { id: 'ticket', label: 'My Tickets', icon: BookmarkIcon, color: 'text-blue-500', path: '/ticket' },
        { id: 'stops', label: 'Bus Stops', icon: MapPin, color: 'text-rose-500', path: '/stops' },
        { id: 'complaints', label: 'Reports', icon: AlertCircle, color: 'text-red-500', path: '/complaints' },
    ];

    const popularRoutes = [
        { number: '401', from: 'Gurgaon', to: 'Delhi', eta: '15 min', seats: 12 },
        { number: '22A', from: 'Ambala', to: 'Chandigarh', eta: '25 min', seats: 8 },
        { number: '105', from: 'Rohtak', to: 'Panipat', eta: '10 min', seats: 15 },
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 pb-24 overflow-y-auto custom-scrollbar">
            {/* Minimal Hero */}
            <div className="pt-16 pb-6 px-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-start gap-4"
                >
                    <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20">
                        <Bus size={28} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">HR-TRACKER</h1>
                        <p className="text-slate-400 font-medium text-sm flex items-center gap-2">
                           <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                           System Online • Haryana Roadways
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Special Promo/Announcement Banner */}
            <div className="px-6 mb-8">
                <motion.div 
                    whileHover={{ scale: 1.01 }}
                    className="bg-gradient-to-r from-primary to-indigo-600 rounded-[2.5rem] p-6 text-white relative overflow-hidden shadow-2xl shadow-primary/20 group cursor-pointer"
                >
                    <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <Bus size={200} strokeWidth={1} />
                    </div>
                    <div className="relative z-10">
                        <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black tracking-widest uppercase mb-3 inline-block">New Feature</span>
                        <h3 className="text-xl font-black mb-1">Smart Ticketing Live!</h3>
                        <p className="text-white/70 text-xs font-bold leading-relaxed max-w-[200px]">Book your tickets online and bypass the long queues at the bus stand.</p>
                        <button onClick={() => navigate('/booking')} className="mt-4 px-6 py-2 bg-white text-primary rounded-xl font-black text-[10px] tracking-widest uppercase hover:px-8 transition-all">Book Now</button>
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
            <div className="px-6 mb-10">
                <div className="grid grid-cols-4 gap-4">
                    {quickAccessItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.path)}
                            className="flex flex-col items-center gap-3 active:scale-95 transition-transform group"
                        >
                            <div className="w-16 h-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 shadow-sm rounded-3xl flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:shadow-lg transition-all group-hover:-translate-y-1">
                                <item.icon size={26} className={item.color} />
                            </div>
                            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Travel Tools */}
            <div className="px-6 mb-12">
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] p-6 border border-slate-100 dark:border-white/5">
                    <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-6 px-2">Travel Utilities</h2>
                    <div className="grid grid-cols-4 gap-4">
                        {secondaryActions.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.path)}
                                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                            >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color} bg-white dark:bg-slate-800 shadow-sm border border-slate-50 dark:border-white/5`}>
                                    <item.icon size={20} />
                                </div>
                                <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter">{item.label}</span>
                            </button>
                        ))}
                    </div>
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

            {/* System Status Banner */}
            <div className="px-6 mt-12 pb-8">
                <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 rounded-3xl p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                        <div>
                            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Fleet Status: Operational</p>
                            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase mt-0.5">94% of buses running on schedule</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">1,240+</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase">Live Units</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
