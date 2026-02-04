import { Search, Mic, MapPin, Bell, BookmarkIcon, Map as MapIcon, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export function HomeScreen() {
    const navigate = useNavigate();

    const onSearchClick = () => navigate('/search');

    const quickAccessItems = [
        { id: 'routes', label: 'My Routes', icon: Clock, color: 'text-blue-400' },
        { id: 'nearby', label: 'Nearby Stops', icon: MapPin, color: 'text-emerald-400' },
        { id: 'saved', label: 'Saved', icon: BookmarkIcon, color: 'text-amber-400' },
        { id: 'map', label: 'Live Map', icon: MapIcon, color: 'text-purple-400' },
    ];

    const popularRoutes = [
        {
            number: '401',
            from: 'Gurgaon',
            to: 'Delhi',
            eta: '15 min',
            distance: '28 km',
            seats: 12
        },
        {
            number: '22A',
            from: 'Ambala',
            to: 'Chandigarh',
            eta: '25 min',
            distance: '45 km',
            seats: 8
        },
        {
            number: '105',
            from: 'Rohtak',
            to: 'Panipat',
            eta: '10 min',
            distance: '62 km',
            seats: 15
        },
    ];

    return (
        <div className="min-h-screen pb-24 overflow-y-auto custom-scrollbar">
            {/* Header Section */}
            <div className="px-6 pt-12 pb-6 relative">
                <div className="flex justify-between items-start mb-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                            HR Tracker
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Haryana Roadways Live</p>
                    </motion.div>

                    <button className="p-2 glass-card rounded-full text-slate-300 hover:text-white transition-colors relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    </button>
                </div>

                {/* Location Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 glass-card rounded-full text-xs text-slate-300">
                    <MapPin size={12} className="text-emerald-400" />
                    <span>Gurgaon, Haryana</span>
                </div>
            </div>

            {/* Main Search */}
            <div className="px-6 relative z-20">
                <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    onClick={onSearchClick}
                    className="w-full glass-input rounded-2xl p-4 flex items-center gap-4 group transition-all"
                >
                    <Search size={24} className="text-slate-400 group-hover:text-blue-400 transition-colors" />
                    <span className="flex-1 text-left text-slate-500 group-hover:text-slate-300 transition-colors">
                        Where to next?
                    </span>
                    <div className="p-2 bg-slate-800/50 rounded-lg text-slate-400">
                        <Mic size={18} />
                    </div>
                </motion.button>
            </div>

            {/* Quick Access Grid */}
            <div className="px-6 mt-8">
                <h2 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">
                    Quick Access
                </h2>

                <div className="grid grid-cols-4 gap-3">
                    {quickAccessItems.map((item, index) => (
                        <motion.button
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + index * 0.05 }}
                            onClick={() => {
                                if (item.id === 'map') navigate('/tracking');
                                else if (item.id === 'nearby') navigate('/stops');
                                else if (item.id === 'saved') navigate('/booking');
                                else navigate('/search');
                            }}
                            className="flex flex-col items-center gap-2"
                        >
                            <div className="glass-card w-14 h-14 rounded-2xl flex items-center justify-center hover:bg-white/5 transition-colors group">
                                <item.icon size={24} className={`${item.color} group-hover:scale-110 transition-transform`} strokeWidth={2} />
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium">
                                {item.label}
                            </span>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Popular Routes */}
            <div className="px-6 mt-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                        Popular Routes
                    </h2>
                    <button className="text-xs text-blue-400 hover:text-blue-300">View All</button>
                </div>

                <div className="space-y-3">
                    {popularRoutes.map((route, index) => (
                        <motion.button
                            key={route.number}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + index * 0.1 }}
                            onClick={() => navigate('/route-details')}
                            className="w-full glass-card rounded-2xl p-4 hover:bg-white/5 transition-all group text-left relative overflow-hidden"
                        >
                            {/* Hover Gradient Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="flex items-center gap-4 relative z-10">
                                {/* Route Badge */}
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
                                    <span className="text-lg font-bold text-white font-mono">
                                        {route.number}
                                    </span>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span className="text-sm font-semibold text-slate-200">
                                            {route.from}
                                        </span>
                                        <ArrowRight size={14} className="text-slate-500" />
                                        <span className="text-sm font-semibold text-slate-200">
                                            {route.to}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-400">
                                        <span className="text-emerald-400 font-medium bg-emerald-400/10 px-1.5 py-0.5 rounded">
                                            {route.eta}
                                        </span>
                                        <span>•</span>
                                        <span>{route.seats} seats left</span>
                                    </div>
                                </div>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Promo / Banner Area */}
            <div className="px-6 mt-8">
                <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                    <h3 className="text-lg font-bold text-white mb-1">Get 20% Off</h3>
                    <p className="text-xs text-slate-300 mb-3 max-w-[70%]">Book your first ticket via the app and get instant discount.</p>
                    <button className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold rounded-lg transition-colors">
                        Claim Offer
                    </button>
                </div>
            </div>
        </div>
    );
}
