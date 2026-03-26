// src/components/layout/Sidebar.tsx
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Map, Search, Calendar, AlertCircle,
  HelpCircle, Bell, User, Shield, LogOut, Sun, Moon, X
} from 'lucide-react';
import { logout, toggleTheme } from '../../store';
import type { RootState } from '../../store';

interface Props { open: boolean; onClose: () => void; }

const links = [
  { to: '/',             icon: Home,         label: 'Home' },
  { to: '/map',          icon: Map,          label: 'Live Map' },
  { to: '/search',       icon: Search,       label: 'Search Routes' },
  { to: '/schedule',     icon: Calendar,     label: 'Scheduled Bus Tracker' },
  { to: '/complaints',   icon: AlertCircle,  label: 'Complaints' },
  { to: '/faq',          icon: HelpCircle,   label: 'F & Q' },
  { to: '/notifications',icon: Bell,         label: 'Announcements' },
  { to: '/profile',      icon: User,         label: 'Settings & Profile' },
];

export default function Sidebar({ open, onClose }: Props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.auth.user);
  const isDark = useSelector((s: RootState) => s.theme.isDark);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="fixed left-0 top-0 bottom-0 w-72 bg-white dark:bg-gray-900 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="bg-blue-700 dark:bg-blue-900 px-5 pt-10 pb-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                    {(user?.name ?? 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm leading-tight">
                      {user?.name ?? 'Commuter'}
                    </p>
                    <p className="text-blue-200 text-xs">{user?.phone}</p>
                    {user?.isAdmin && (
                      <span className="mt-1 inline-block bg-amber-400 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ADMIN
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={onClose} className="text-white/70 hover:text-white">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto py-3 px-2">
              {links.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to} to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}

              {user?.isAdmin && (
                <NavLink
                  to="/admin" onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`
                  }
                >
                  <Shield size={18} />
                  Admin Dashboard
                </NavLink>
              )}

              {/* Dark mode toggle */}
              <div className="mx-1 mt-3 px-3 py-2.5 flex items-center gap-3 rounded-lg">
                {isDark ? <Moon size={18} className="text-gray-400" /> : <Sun size={18} className="text-gray-400" />}
                <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                  {isDark ? 'Dark Mode' : 'Light Mode'}
                </span>
                <button
                  onClick={() => dispatch(toggleTheme())}
                  className={`relative w-11 h-6 rounded-full transition-colors ${isDark ? 'bg-blue-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isDark ? 'translate-x-5' : ''}`} />
                </button>
              </div>
            </nav>

            {/* Logout */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-3">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
