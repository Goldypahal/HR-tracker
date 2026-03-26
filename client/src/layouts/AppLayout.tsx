import { useState, useEffect, useRef } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MapIcon, Search, Clock, MapPin, Menu, Moon, Sun, Bus, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme, type RootState } from '../store';
import { API_BASE_URL } from '../api/config';
import { useMapState } from '../context/MapStateContext';
import { useT } from '../hooks/useT';
import ErrorBoundary from '../components/ErrorBoundary';

function LocationBanner() {
    const { locationError } = useMapState();
    if (!locationError) return null;

    return (
        <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed top-20 md:top-6 left-1/2 -translate-x-1/2 z-[999] bg-white dark:bg-slate-900 border border-red-500/20 text-red-500 px-6 py-3 rounded-2xl shadow-xl font-black flex items-center gap-3 backdrop-blur-md"
        >
            <MapPin size={18} className="animate-pulse" />
            <span className="text-xs uppercase tracking-wider">
                {locationError === 'permission_denied' 
                    ? 'Location Access Denied - Enable GPS' 
                    : 'GPS Unavailable - Using Offline Fallback'}
            </span>
        </motion.div>
    );
}

export function AppLayout() {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isTriggeringSos, setIsTriggeringSos] = useState(false);
    const [showSosWarning, setShowSosWarning] = useState(false);
    const [sosCountdown, setSosCountdown] = useState(8);
    const sosTimerRef = useRef<any>(null);
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);
    const { isDark } = useSelector((state: RootState) => state.theme);
    const { t } = useT();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    const mobileNavItems = [
        { icon: MapIcon, label: t('nav_home'), path: '/' },
        { icon: Search, label: t('nav_search'), path: '/search' },
        { icon: MapPin, label: t('nav_tracking'), path: '/tracking' },
        { icon: Clock, label: t('nav_schedule'), path: '/schedule' },
    ];

    const startSosWarning = () => {
        if (showSosWarning) return;
        setShowSosWarning(true);
        setSosCountdown(8);

        sosTimerRef.current = setInterval(() => {
            setSosCountdown(prev => {
                if (prev <= 1) {
                    if (sosTimerRef.current) clearInterval(sosTimerRef.current);
                    triggerSos();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const cancelSos = () => {
        if (sosTimerRef.current) clearInterval(sosTimerRef.current);
        setShowSosWarning(false);
        setSosCountdown(8);
    };

    const triggerSos = async () => {
        setShowSosWarning(false);
        setIsTriggeringSos(true);
        // Immediately place the emergency call
        window.location.href = 'tel:112';
        try {
            await fetch(`${API_BASE_URL}/api/sos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user ? (user as any).email : 'guest',
                    lat: 28.4595,
                    lng: 77.0266,
                    bus_id: 'UNKNOWN_BUS'
                })
            });
        } catch (e) {
            console.error(e);
        } finally {
            setIsTriggeringSos(false);
        }
    };

    const SosWarningOverlay = showSosWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 pointer-events-auto">
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 max-sm w-full text-center shadow-2xl">
                <div className="w-20 h-20 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <ShieldAlert size={40} />
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Sending SOS...</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium">Emergency signal will be broadcasted to Admin in:</p>
                <div className="text-6xl font-black text-red-500 mb-8">{sosCountdown}</div>
                <div className="flex gap-4">
                    <button onClick={cancelSos} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl font-bold transition-colors">
                        Cancel
                    </button>
                    <button onClick={() => { if (sosTimerRef.current) clearInterval(sosTimerRef.current); triggerSos(); }} className="flex-1 py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-500/20 transition-all">
                        Send Now
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <LocationBanner />
            {!isMobile ? (
                <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
                    {SosWarningOverlay}
                    <Sidebar />
                    <main className="flex-1 relative overflow-y-auto h-full custom-scrollbar">
                        <Outlet />
                    </main>

                    <button
                        onClick={startSosWarning}
                        className={`absolute bottom-8 right-8 w-16 h-16 rounded-3xl bg-red-500 hover:bg-red-600 shadow-xl shadow-red-500/20 flex flex-col items-center justify-center transition-all ${isTriggeringSos ? 'animate-pulse scale-90' : 'hover:scale-105'}`}
                        title="Tap for Emergency SOS"
                    >
                        <ShieldAlert className="text-white" size={28} />
                        <span className="text-[9px] font-black text-white mt-0.5 tracking-widest uppercase">SOS</span>
                    </button>
                </div>
            ) : (
                <div className="flex flex-col h-screen bg-white dark:bg-slate-950 text-[#1E293B] dark:text-white">
                    {SosWarningOverlay}
                    <header className="h-16 px-6 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-40 border-b border-slate-100 dark:border-white/5 shadow-sm">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 -ml-2 text-slate-500 dark:text-slate-400"
                        >
                            <Menu size={24} />
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center transform -rotate-3 shadow-lg shadow-primary/20">
                                <Bus size={20} className="text-white" />
                            </div>
                            <span className="font-black text-slate-800 dark:text-white tracking-tighter">HR TRACKER</span>
                        </div>
                        <button
                            onClick={() => dispatch(toggleTheme())}
                            className="p-2 -mr-2 text-slate-500 dark:text-slate-400"
                        >
                            {!isDark ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                    </header>

                    <main className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pb-24">
                        <Outlet />
                    </main>

                    <AnimatePresence>
                        {isSidebarOpen && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
                                onClick={() => setIsSidebarOpen(false)}
                            />
                        )}
                    </AnimatePresence>

                    <div className={`fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                        <Sidebar onClose={() => setIsSidebarOpen(false)} />
                    </div>

                    <button
                        onClick={startSosWarning}
                        className={`fixed bottom-[100px] right-6 w-14 h-14 z-40 rounded-3xl bg-red-500 text-white shadow-xl shadow-red-500/30 flex items-center justify-center transition-all ${isTriggeringSos ? 'animate-pulse scale-90' : 'active:scale-95'}`}
                        title="Tap for Emergency SOS"
                    >
                        <ShieldAlert size={28} />
                    </button>

                    <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-100 dark:border-white/5 px-6 py-4 safe-area-bottom z-40">
                        <div className="flex items-center justify-around max-w-md mx-auto">
                            {mobileNavItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <button
                                        key={item.path}
                                        onClick={() => navigate(item.path)}
                                        className="flex flex-col items-center gap-1.5 transition-all relative"
                                    >
                                        <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                            }`}>
                                            <item.icon
                                                size={20}
                                                strokeWidth={isActive ? 3 : 2}
                                            />
                                        </div>
                                        <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${isActive ? 'text-primary' : 'text-slate-400'
                                            }`}>
                                            {item.label}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
