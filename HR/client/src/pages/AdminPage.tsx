// src/pages/AdminPage.tsx
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import {
  Bus, AlertTriangle, Users, Activity,
  Send, Plus, CheckCircle, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import type { RootState } from '../store';
import { busApi, complaintApi, notificationApi } from '../api/services';
import type { Complaint } from '../types';

export default function AdminPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  if (!user?.isAdmin) return <Navigate to="/" replace />;

  const [buses, setBuses] = useState<{ id: string; busNumber: string; routeName: string; isAC: boolean; status: string }[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'fleet' | 'complaints' | 'announce'>('overview');
  const [announce, setAnnounce] = useState({ title: '', body: '', type: 'info' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([busApi.getAll(), complaintApi.getAll()])
      .then(([b, c]) => { setBuses(b.data as typeof buses); setComplaints(c.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const handleResolve = async (id: string) => {
    try {
      await complaintApi.update(id, { status: 'Resolved', resolution: 'Issue reviewed and resolved by admin.' });
      setComplaints(complaints.map(c => c.id === id ? { ...c, status: 'Resolved' } : c));
      toast.success('Complaint resolved');
    } catch { toast.error('Failed to update'); }
  };

  const handleSendAnnouncement = async () => {
    if (!announce.title || !announce.body) { toast.error('Fill all fields'); return; }
    setSending(true);
    try {
      await notificationApi.create(announce);
      toast.success('Announcement sent to all users');
      setAnnounce({ title: '', body: '', type: 'info' });
    } catch { toast.error('Failed to send'); }
    finally { setSending(false); }
  };

  const active = buses.filter(b => b.status === 'active').length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const underReview = complaints.filter(c => c.status === 'Under Review').length;

  const stats = [
    { label: 'Active Buses', value: active, icon: Bus, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Total Fleet', value: buses.length, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Pending Complaints', value: pending, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
    { label: 'Under Review', value: underReview, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'fleet', label: 'Fleet' },
    { id: 'complaints', label: `Complaints${pending > 0 ? ` (${pending})` : ''}` },
    { id: 'announce', label: 'Announce' },
  ] as const;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-700 to-blue-600 rounded-2xl p-5 text-white mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-lg">Admin Dashboard</p>
            <p className="text-blue-100 text-sm">{user.name ?? user.phone} • {user.employeeId}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-blue-300'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`${s.bg} rounded-2xl p-4`}>
                <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
                <p className={`text-2xl font-bold ${s.color}`}>{loading ? '—' : s.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
            <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</p>
            <div className="space-y-2">
              {[
                { label: 'Review pending complaints', count: pending, action: () => setTab('complaints'), color: 'text-red-600' },
                { label: 'Send announcement to passengers', action: () => setTab('announce'), color: 'text-blue-600' },
                { label: 'Manage bus fleet', action: () => setTab('fleet'), color: 'text-green-600' },
              ].map(item => (
                <button key={item.label} onClick={item.action}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors text-left">
                  <CheckCircle className={`w-4 h-4 ${item.color}`} />
                  <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{item.label}</span>
                  {item.count != null && item.count > 0 && (
                    <span className="w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center font-bold">{item.count}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fleet */}
      {tab === 'fleet' && (
        <div className="space-y-3">
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}</div>
          ) : buses.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><Bus className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>No buses</p></div>
          ) : buses.map(bus => (
            <div key={bus.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                bus.status === 'active' ? 'bg-green-500' : bus.status === 'delayed' ? 'bg-orange-500' : 'bg-red-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{bus.busNumber}</p>
                <p className="text-xs text-gray-400">{bus.routeName}</p>
              </div>
              {bus.isAC && (
                <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-lg">AC</span>
              )}
              <span className={`text-xs font-medium uppercase ${
                bus.status === 'active' ? 'text-green-600' : bus.status === 'delayed' ? 'text-orange-600' : 'text-red-600'
              }`}>{bus.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* Complaints */}
      {tab === 'complaints' && (
        <div className="space-y-3">
          {loading ? (
            <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse" />)}</div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>No complaints</p></div>
          ) : complaints.map(c => {
            const statusColor = c.status === 'Resolved' ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
              : c.status === 'Under Review' ? 'text-orange-600 bg-orange-50 dark:bg-orange-900/20'
              : 'text-gray-600 bg-gray-50 dark:bg-gray-700';
            return (
              <div key={c.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{c.title}</p>
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-medium flex-shrink-0 ${statusColor}`}>{c.status}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{c.description}</p>
                {c.busNumber && <p className="text-xs text-gray-400">Bus: {c.busNumber}</p>}
                {c.status !== 'Resolved' && (
                  <button onClick={() => handleResolve(c.id)}
                    className="mt-3 w-full py-2 text-xs font-medium bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                    Mark as Resolved
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Announce */}
      {tab === 'announce' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Send className="w-4 h-4 text-blue-600" />
            <p className="font-semibold text-gray-900 dark:text-white">Send Announcement</p>
          </div>
          <p className="text-xs text-gray-400">This will be visible to all passengers in the app.</p>
          <div className="space-y-3">
            <input value={announce.title} onChange={e => setAnnounce({ ...announce, title: e.target.value })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Title (e.g. Holiday Schedule)" />
            <textarea value={announce.body} onChange={e => setAnnounce({ ...announce, body: e.target.value })} rows={4}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Message body..." />
            <select value={announce.type} onChange={e => setAnnounce({ ...announce, type: e.target.value })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="info">Info (blue)</option>
              <option value="warning">Warning (orange)</option>
              <option value="success">Success (green)</option>
            </select>
            <button onClick={handleSendAnnouncement} disabled={sending}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {sending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? 'Sending...' : 'Send to All Users'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
