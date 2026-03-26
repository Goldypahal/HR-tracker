import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, X, Home, Info, User, Shield,
    CreditCard, Map, BookOpen, Languages,
    AlertCircle, Share2, Trash2, Globe, Bus
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import SearchBar from './SearchBar';
import LoginModal from './LoginModal';
import EmergencyModal from './EmergencyModal';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';

const Sidebar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [showSOS, setShowSOS] = useState(false);
    const [showLangs, setShowLangs] = useState(false);

    const { user, role, logout, deleteAccount } = useAuth();
    const { t, setLang, lang } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const handleNav = (path) => {
        navigate(path);
        setIsOpen(false);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'HR Tracker',
            text: 'Track Haryana Roadways buses live!',
            url: window.location.origin
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.origin);
                alert("App link copied to clipboard!");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'à¤¹à¤¿à¤¨à¥à¤¦à¥€' },
        { code: 'es', name: 'EspaÃ±ol' },
        { code: 'fr', name: 'FranÃ§ais' }
    ];

    const preventMapInteraction = (e) => {
        e.stopPropagation();
    };

    return (
        <>
            <button
                onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
                onMouseDown={preventMapInteraction}
                onTouchStart={preventMapInteraction}
                onDoubleClick={preventMapInteraction}
                className="absolute top-4 left-4 z-[1001] p-2 bg-slate-900/80 backdrop-blur-md rounded-lg text-white hover:bg-slate-800 transition-colors border border-white/10"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <motion.div
                initial={{ x: -320 }}
                animate={{ x: isOpen ? 0 : -320 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                onMouseDown={preventMapInteraction}
                onMouseUp={preventMapInteraction}
                onClick={preventMapInteraction}
                onDoubleClick={preventMapInteraction}
                onTouchStart={preventMapInteraction}
                onTouchEnd={preventMapInteraction}
                onScroll={preventMapInteraction}
                onWheel={preventMapInteraction}
                className="absolute top-0 left-0 h-full w-80 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 z-[1000] flex flex-col shadow-2xl text-white"
            >

                <div className="p-6 border-b border-white/10 bg-slate-900/50 pl-16">
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <span className="text-amber-500">HR</span> Tracker
                    </h1>
                    <p className="text-xs text-gray-300 mt-1">Haryana Roadways Live</p>
                </div>

                <div className="p-4">
                    <SearchBar onSearch={(val) => console.log(val)} />
                </div>

                <nav className="flex-1 overflow-y-auto py-2 custom-scrollbar">
                    <div className="px-4 space-y-1">
                        <NavItem icon={<Home size={18} />} label={t('live_map')} active={location.pathname === '/'} onClick={() => handleNav('/')} />
                        <NavItem icon={<CreditCard size={18} />} label={t('check_fare')} active={location.pathname === '/fare'} onClick={() => handleNav('/fare')} />
                        <NavItem icon={<Map size={18} />} label={t('bus_stops')} active={location.pathname === '/stops'} onClick={() => handleNav('/stops')} />
                        <NavItem icon={<BookOpen size={18} />} label={t('book_tickets')} active={location.pathname === '/booking'} onClick={() => handleNav('/booking')} />
                        <NavItem icon={<Info size={18} />} label={t('complaints')} active={location.pathname === '/complaints'} onClick={() => handleNav('/complaints')} />

                        <div className="pt-4 pb-2 border-t border-white/5">
                            <NavItem
                                icon={<Languages size={18} />}
                                label={t('language')}
                                onClick={() => setShowLangs(!showLangs)}
                            />
                            <AnimatePresence>
                                {showLangs && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="ml-8 overflow-hidden flex flex-col gap-1 mt-1 pb-2"
                                    >
                                        {languages.map(l => (
                                            <button
                                                key={l.code}
                                                onClick={() => { setLang(l.code); setShowLangs(false); }}
                                                className={`text-left text-xs p-2 rounded-lg transition-colors ${lang === l.code ? 'bg-amber-500 text-slate-950 font-bold' : 'text-gray-400 hover:bg-white/5'}`}
                                            >
                                                {l.name}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <NavItem
                                icon={<AlertCircle size={18} className="text-red-500" />}
                                label={t('emergency')}
                                className="text-red-500 hover:bg-red-500/10"
                                onClick={() => { setShowSOS(true); setIsOpen(false); }}
                            />
                            <NavItem icon={<Share2 size={18} />} label={t('share_app')} onClick={handleShare} />

                        </div>
                    </div>

                    <div className="mt-4 px-4 border-t border-white/10 pt-4 pb-8">
                        {user ? (
                            <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full ${role === 'admin' ? 'bg-red-500/20 text-red-500' : 'bg-amber-500/20 text-amber-500'}`}>
                                        {role === 'admin' ? <Shield size={18} /> : <User size={18} />}
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-semibold text-white truncate">{user.name || user.email}</p>
                                        <p className="text-[10px] text-gray-400 capitalize">{role}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={logout}
                                        className="text-[10px] bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg transition-colors border border-white/5"
                                    >
                                        {t('logout')}
                                    </button>
                                    <button
                                        onClick={deleteAccount}
                                        className="text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-500 py-2 rounded-lg transition-colors border border-red-500/20"
                                    >
                                        {t('delete_account')}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowLogin(true)}
                                className="w-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/50 py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-semibold"
                            >
                                <User size={18} />
                                {t('login_admin')}
                            </button>
                        )}
                    </div>
                </nav>

                <div className="p-4 border-t border-white/10 text-center text-[10px] text-gray-500 bg-slate-900/50">
                    &copy; 2026 Haryana Roadways Live
                </div>
            </motion.div>

            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
            <EmergencyModal isOpen={showSOS} onClose={() => setShowSOS(false)} />
        </>
    );
};

const NavItem = ({ icon, label, active, onClick, className = "" }: { icon: any, label: any, active?: boolean, onClick: any, className?: string }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${active
            ? 'bg-amber-500/20 text-amber-500 border border-amber-500/20'
            : 'text-gray-400 hover:bg-white/5 hover:text-white'
            } ${className}`}
    >
        {icon}
        <span className="font-medium text-sm">{label}</span>
    </button>
);

export default Sidebar;
