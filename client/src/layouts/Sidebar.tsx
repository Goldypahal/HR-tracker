import { MapPin, Search, Clock, Home, Settings, AlertCircle, HelpCircle, Calendar, LogOut, X, Moon, Sun, Bus } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';

interface SidebarProps {
    onClose?: () => void;
    theme: string;
    toggleTheme: () => void;
}

export function Sidebar({ onClose, theme, toggleTheme }: SidebarProps) {
    const { logout, user } = useAuth();
    const { lang, setLang, t } = useTranslation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
        if (onClose) onClose();
    };

    const menuItems = [
        { icon: Home, label: t('live_map'), path: '/' },
        { icon: Search, label: t('find_buses'), path: '/search' },
        { icon: MapPin, label: t('live_map'), path: '/tracking' },
        { icon: Clock, label: t('book_tickets'), path: '/booking' },
        { icon: Calendar, label: t('schedule'), path: '/schedule' },
        { icon: HelpCircle, label: 'FAQ', path: '/faq' },
        { icon: Settings, label: 'Settings', path: '/settings' },
        { icon: AlertCircle, label: t('complaints'), path: '/complaints' },
    ];

    return (
        <div className="w-68 h-screen bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-white/5 p-6 flex flex-col relative z-50">
            {/* Brand & Close */}
            <div className="flex items-center justify-between mb-8 mt-2">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
                        <Bus size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-800 dark:text-white leading-tight">HR Tracker</h2>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">Haryana Roadways</span>
                    </div>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="space-y-1.5 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${isActive
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-primary'
                            }`
                        }
                    >
                        <item.icon size={20} className="transition-transform group-hover:scale-110" />
                        <span className="font-semibold text-sm">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User / Footer */}
            <div className="mt-auto pt-4 space-y-2 border-t border-gray-100 dark:border-white/5">
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-white/5 rounded-xl">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Theme</span>
                    <button
                        onClick={toggleTheme}
                        className="p-1.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-primary hover:scale-110 transition-transform"
                    >
                        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                    </button>
                </div>

                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-white/5 rounded-xl">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('language')}</span>
                    <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                        className="bg-transparent text-sm font-bold text-gray-800 dark:text-white outline-none cursor-pointer"
                    >
                        <option value="en" className="text-black">EN</option>
                        <option value="hi" className="text-black">HI</option>
                        <option value="es" className="text-black">ES</option>
                        <option value="fr" className="text-black">FR</option>
                    </select>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-white/5 rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold">
                        {user ? (user as any).name?.charAt(0) : 'G'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{user ? (user as any).name : 'Guest User'}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate font-medium uppercase tracking-tighter">Premium Pass</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
