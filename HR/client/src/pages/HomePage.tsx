// src/pages/HomePage.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Map, Search, Calendar, AlertCircle, Clock, Bell } from 'lucide-react';
import { format } from 'date-fns';
import Layout from '../components/layout/Layout';
import type { RootState } from '../store';
import type { RecentRoute, Notification } from '../types';
import { userApi, notificationApi } from '../api/services';

const actions = [
  { icon: Search,       label: 'Search Routes',  sub: 'Find buses',      path: '/search',    color: 'bg-blue-600' },
  { icon: Map,          label: 'Live Map',        sub: 'Track buses',     path: '/map',       color: 'bg-teal-600' },
  { icon: Calendar,     label: 'Timetable',       sub: 'Schedules',       path: '/schedule',  color: 'bg-orange-500' },
  { icon: AlertCircle,  label: 'Complaints',      sub: 'Report issue',    path: '/complaints',color: 'bg-purple-600' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.auth.user);
  const [routes, setRoutes] = useState<RecentRoute[]>([]);
  const [notifs, setNotifs] = useState<Notification[]>([]);

  useEffect(() => {
    userApi.getRecentRoutes().then(r => setRoutes(r.data)).catch(() => {});
    notificationApi.getAll().then(r => setNotifs(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <Layout title="HR Bus Tracker">
      {/* Hero */}
      <div className="bg-blue-700 dark:bg-blue-900 px-4 pb-5">
        <p className="text-blue-200 text-sm">Hello, {user?.name?.split(' ')[0] ?? 'Commuter'} 👋</p>
        <h2 className="text-white text-xl font-bold mt-0.5">Where are you going today?</h2>
      </div>

      <div className="px-4 py-4 space-y-5">
        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          {actions.map(({ icon: Icon, label, sub, path, color }, i) => (
            <motion.button
              key={path}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => navigate(path)}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 flex flex-col items-start gap-3 shadow-sm hover:shadow-md transition-shadow text-left"
            >
              <div className={`${color} w-10 h-10 rounded-xl flex items-center justify-center`}>
                <Icon size={20} className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{label}</p>
                <p className="text-xs text-gray-400">{sub}</p>
              </div>
            </motion.button>
          ))}
        </div>

        {/* My Routes */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">My Routes</h3>
            <button onClick={() => navigate('/search')} className="text-xs text-blue-600">Search new</button>
          </div>
          {routes.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center text-sm text-gray-400">
              No recent routes. Search a route to see it here.
            </div>
          ) : (
            <div className="space-y-2">
              {routes.map(r => (
                <button
                  key={r.id}
                  onClick={() => navigate(`/search?from=${r.fromCity}&to=${r.toCity}`)}
                  className="w-full bg-white dark:bg-gray-800 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow"
                >
                  <Clock size={15} className="text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm text-left text-gray-700 dark:text-gray-200">
                    {r.fromCity.split(',')[0]} → {r.toCity.split(',')[0]}
                  </span>
                  <span className="text-xs text-gray-400">{format(new Date(r.searchedAt), 'dd MMM')}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Announcements */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">Announcements</h3>
            <button onClick={() => navigate('/notifications')} className="text-xs text-blue-600">View all</button>
          </div>
          <div className="space-y-2">
            {notifs.map(n => {
              const color = n.type === 'warning' ? 'border-orange-300 bg-orange-50 dark:bg-orange-900/10' :
                n.type === 'success' ? 'border-green-300 bg-green-50 dark:bg-green-900/10' :
                'border-blue-200 bg-blue-50 dark:bg-blue-900/10';
              const iconColor = n.type === 'warning' ? 'text-orange-500' : n.type === 'success' ? 'text-green-500' : 'text-blue-500';
              return (
                <div key={n.id} className={`border rounded-xl p-3 flex gap-3 ${color}`}>
                  <Bell size={16} className={`${iconColor} flex-shrink-0 mt-0.5`} />
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{n.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Layout>
  );
}
