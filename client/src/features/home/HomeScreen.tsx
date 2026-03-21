import { Search, Mic, MapPin, BookmarkIcon, Clock, ArrowRight, Bus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from '../../context/LanguageContext';

export function HomeScreen() {
    const navigate = useNavigate();
    // @ts-ignore
    const { t } = useTranslation();

    const onSearchClick = () => navigate('/search');

    const [recentSearches, setRecentSearches] = useState<any[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem('search_history');
        if (saved) setRecentSearches(JSON.parse(saved).map((s: string) => {
            const [from, to] = s.split(' → ');
            return { from, to };
        }));
    }, []);

    const quickAccessItems = [
        { id: 'routes', label: t('quick_routes'), icon: Clock, color: 'text-primary' },
        { id: 'nearby', label: t('quick_nearby'), icon: MapPin, color: 'text-accent' },
        { id: 'saved', label: t('quick_schedule'), icon: BookmarkIcon, color: 'text-primary' },
        { id: 'map', label: t('quick_tracking'), icon: Bus, color: 'text-primary-hover' },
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
                    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <Bus size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{t('home_title')}</h1>
                        <p className="text-slate-400 font-medium text-sm">{t('home_subtitle')}</p>
                    </div>
                </motion.div>
            </div>

            {/* Main Search Bar */}
            <div className="px-6 mb-12">
                <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={onSearchClick}
                    className="w-full h-16 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-6 flex items-center gap-4 group transition-all"
                >
                    <Search size={22} className="text-slate-400 group-hover:text-primary transition-colors" />
                    <span className="flex-1 text-left text-slate-400 font-bold group-hover:text-slate-600 dark:group-hover:text-slate-300">
                        {t('search_placeholder')}
                    </span>
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 border border-slate-50 dark:border-slate-700">
                        <Mic size={18} />
                    </div>
                </motion.button>
            </div>

            {/* Quick Actions */}
            <div className="px-6 mb-12">
                <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">{t('services')}</h2>
                <div className="grid grid-cols-4 gap-4">
                    {quickAccessItems.map((item, idx) => (
                        <motion.button
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => {
                                if (item.id === 'map') navigate('/tracking');
                                else navigate('/search');
                            }}
                            className="flex flex-col items-center gap-3"
                        >
                            <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-sm hover:border-primary/20 dark:hover:border-primary/90 transition-all group">
                                <item.icon size={26} className={`${item.color} group-hover:scale-110 transition-transform`} />
                            </div>
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                {item.label}
                            </span>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Popular & Recent */}
            <div className="px-6 space-y-12">
                {recentSearches.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('recent_trips')}</h2>
                            <button className="text-[10px] font-black text-primary uppercase tracking-widest">{t('clear')}</button>
                        </div>
                        <div className="space-y-3">
                            {recentSearches.slice(0, 3).map((route, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => navigate('/search', { state: { route } })}
                                    className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center gap-4 hover:border-primary/10 dark:hover:border-primary/90 transition-all"
                                >
                                    <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                                        <Clock size={16} />
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                                            {route.from} → {route.to}
                                        </p>
                                    </div>
                                    <ArrowRight size={14} className="text-slate-400 dark:text-slate-600" />
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('live_tracks')}</h2>
                        <button className="text-[10px] font-black text-primary uppercase tracking-widest" onClick={() => navigate('/tracking')}>{t('view_map')}</button>
                    </div>
                    <div className="space-y-4">
                        {popularRoutes.map((route) => (
                            <button
                                key={route.number}
                                onClick={() => navigate('/search')}
                                className="w-full p-5 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60 flex items-center gap-5 group hover:bg-white dark:hover:bg-slate-900 hover:border-primary/10 dark:hover:border-primary/90 transition-all"
                            >
                                <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 font-black text-xs text-primary dark:text-accent">
                                    {route.number}
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="text-sm font-black text-slate-800 dark:text-slate-200 mb-1">
                                        {route.from} <span className="text-slate-400 dark:text-slate-600 mx-1">→</span> {route.to}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-primary dark:text-accent bg-primary/5 dark:bg-primary/20 px-2 py-0.5 rounded-full">
                                            {route.eta}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">{route.seats} seats</span>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>
            </div>

            {/* Promo Card */}
            <div className="px-6 mt-12 pb-12">
                <div className="p-8 rounded-[40px] bg-primary relative overflow-hidden shadow-xl shadow-primary/20">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 pointer-events-none" />
                    <h3 className="text-xl font-black text-white mb-2">{t('smart_ticketing')}</h3>
                    <p className="text-xs text-accent mb-6 leading-relaxed opacity-80">{t('promo_desc')}</p>
                    <button className="px-6 py-3 bg-white text-primary text-xs font-black rounded-xl shadow-lg transition-transform active:scale-95">
                        {t('get_started')}
                    </button>
                </div>
            </div>
        </div>
    );
}
