import { useState, useEffect } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MapIcon, Search, Clock, MapPin, Menu, Moon, Sun, Bus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function AppLayout() {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

    const mobileNavItems = [
        { icon: MapIcon, label: 'Home', path: '/' },
        { icon: Search, label: 'Search', path: '/search' },
        { icon: MapPin, label: 'Tracking', path: '/tracking' },
        { icon: Clock, label: 'Schedules', path: '/schedule' },
    ];

    if (!isMobile) {
        // Desktop Layout
        return (
            <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
                <Sidebar theme={theme} toggleTheme={toggleTheme} />
                <main className="flex-1 relative overflow-y-auto h-full custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        );
    }

    // Mobile Layout
    return (
        <div className="flex flex-col h-screen bg-white dark:bg-slate-950 text-[#1E293B] dark:text-white">
            {/* Mobile Header */}
            <header className="h-16 px-6 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-40 border-b border-slate-100 dark:border-white/5 shadow-sm">
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 -ml-2 text-slate-500 dark:text-slate-400"
                >
                    <Menu size={24} />
                </button>
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center transform -rotate-3 shadow-lg shadow-orange-500/20">
                        <Bus size={20} className="text-white" />
                    </div>
                    <span className="font-black text-slate-800 dark:text-white tracking-tighter">HR TRACKER</span>
                </div>
                <button
                    onClick={toggleTheme}
                    className="p-2 -mr-2 text-slate-500 dark:text-slate-400"
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
            </header>

            <main className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar pb-24">
                <Outlet />
            </main>

            {/* Mobile Sidebar Overlay */}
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

            {/* Mobile Sidebar/Drawer */}
            <div className={`fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <Sidebar theme={theme} toggleTheme={toggleTheme} onClose={() => setIsSidebarOpen(false)} />
            </div>

            {/* Mobile Bottom Navigation */}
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
                                <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-orange-600 text-white shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}>
                                    <item.icon
                                        size={20}
                                        strokeWidth={isActive ? 3 : 2}
                                    />
                                </div>
                                <span className={`text-[9px] font-black uppercase tracking-widest transition-colors ${isActive ? 'text-orange-600' : 'text-slate-400'
                                    }`}>
                                    {item.label}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}
