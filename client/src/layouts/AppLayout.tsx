import { useState, useEffect } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MapIcon, Search, Clock, MapPin } from 'lucide-react';

export function AppLayout() {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const mobileNavItems = [
        { icon: MapIcon, label: 'Home', path: '/' },
        { icon: Search, label: 'Search', path: '/search' },
        { icon: MapPin, label: 'Tracking', path: '/tracking' },
        { icon: Clock, label: 'Booking', path: '/booking' },
    ];

    if (!isMobile) {
        // Desktop Layout
        return (
            <div className="flex h-screen bg-slate-950 overflow-hidden">
                <Sidebar />
                <main className="flex-1 relative overflow-y-auto h-full scrollbar-hide bg-slate-950/50">
                    <Outlet />
                </main>
            </div>
        );
    }

    // Mobile Layout
    return (
        <div className="flex flex-col h-screen bg-slate-950 text-white">
            <main className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide pb-20 safe-area-bottom">
                <Outlet />
            </main>

            {/* Mobile Bottom Navigation - Glassmorphism */}
            <div className="fixed bottom-0 left-0 right-0 glass-panel border-t-0 px-6 py-4 safe-area-bottom z-50">
                <div className="flex items-center justify-around max-w-md mx-auto">
                    {mobileNavItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className="flex flex-col items-center gap-1.5 transition-all relative"
                            >
                                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-amber-500/20 text-amber-500' : 'text-slate-400 hover:text-slate-200'
                                    }`}>
                                    <item.icon
                                        size={22}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                </div>
                                <span className={`text-[10px] font-medium transition-colors ${isActive ? 'text-amber-500' : 'text-slate-500'
                                    }`}>
                                    {item.label}
                                </span>
                                {isActive && (
                                    <div className="absolute -bottom-4 w-8 h-1 bg-amber-500 rounded-t-full opacity-50 blur-[2px]" />
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}
