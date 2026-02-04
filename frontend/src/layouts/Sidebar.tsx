import { MapPin, Search, Clock, Home, User, Settings, AlertCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export function Sidebar() {
    const menuItems = [
        { icon: Home, label: 'Dashboard', path: '/' },
        { icon: Search, label: 'Find Bus', path: '/search' },
        { icon: MapPin, label: 'Live Tracking', path: '/tracking' },
        { icon: Clock, label: 'Book Tickets', path: '/booking' },
        { icon: MapPin, label: 'Bus Stops', path: '/stops' },
        { icon: AlertCircle, label: 'Complaints', path: '/complaints' },
    ];

    return (
        <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col p-4 shadow-xl z-20">
            {/* Brand */}
            <div className="flex items-center gap-3 px-2 mb-8 mt-2">
                <div className="w-10 h-10 bg-[#2196F3] rounded-xl flex items-center justify-center transform -rotate-3 shadow-lg">
                    <span className="text-xl text-white font-[Bangers]">HR</span>
                </div>
                <div>
                    <h1 className="text-xl font-[Bangers] text-[#2196F3] tracking-wider leading-none">Haryana</h1>
                    <p className="text-xs text-gray-500 font-medium">Bus Tracker</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${isActive
                                ? 'bg-[#E3F2FD] text-[#2196F3] shadow-sm font-semibold'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-[#2196F3]'}
            `}
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={20} className={isActive ? 'stroke-[2.5px]' : 'stroke-2'} />
                                <span className="text-sm">{item.label}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User / Footer */}
            <div className="mt-auto border-t border-gray-100 pt-4">
                <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-gray-50 transition-colors text-left group">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-[#2196F3] group-hover:bg-[#E3F2FD] transition-colors">
                        <User size={16} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">Guest User</p>
                        <p className="text-xs text-gray-500">Sign in to sync</p>
                    </div>
                    <Settings size={16} className="text-gray-400 group-hover:text-[#2196F3]" />
                </button>
            </div>
        </div>
    );
}
