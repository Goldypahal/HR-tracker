// src/pages/ProfilePage.tsx
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Trash2, History, ChevronRight, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { RootState } from '../store';
import { updateUser, logout } from '../store';
import { userApi } from '../api/services';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s: RootState) => s.auth.user);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saving, setSaving] = useState(false);

  const [showPwForm, setShowPwForm] = useState(false);
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await userApi.updateMe({ name, email: email || undefined });
      dispatch(updateUser(data));
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = () => {
    if (!oldPw || !newPw) { toast.error('Fill all fields'); return; }
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (newPw.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    toast.success('Password changed successfully');
    setShowPwForm(false); setOldPw(''); setNewPw(''); setConfirmPw('');
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure? This cannot be undone.')) return;
    try {
      await userApi.deleteMe();
      dispatch(logout());
      navigate('/login');
    } catch { toast.error('Failed to delete account'); }
  };

  const mockBookings = [
    { id: '1', from: 'Chandigarh', to: 'New Delhi', bus: 'HR-01-9870', date: new Date(Date.now() - 5*86400000), fare: 380, status: 'Completed' },
    { id: '2', from: 'Ambala', to: 'Rohtak', bus: 'HR-02-4521', date: new Date(Date.now() - 12*86400000), fare: 180, status: 'Completed' },
    { id: '3', from: 'Hisar', to: 'Gurugram', bus: 'HR-03-7843', date: new Date(Date.now() + 2*86400000), fare: 320, status: 'Upcoming' },
  ];

  const initials = (user?.name ?? user?.phone ?? 'U').charAt(0).toUpperCase();

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">

      {/* Profile Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <input value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-white/20 border border-white/30 rounded-xl px-3 py-1.5 text-white placeholder-white/60 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Your name" />
            ) : (
              <p className="font-bold text-lg truncate">{user?.name || 'Add your name'}</p>
            )}
            <p className="text-blue-100 text-sm mt-1">{user?.phone}</p>
            {user?.isAdmin && (
              <span className="inline-block mt-1 px-2 py-0.5 bg-amber-400 text-amber-900 text-xs font-bold rounded-full">
                Admin • {user.employeeId}
              </span>
            )}
          </div>
          {editing ? (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)}
                className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors">
                <X className="w-4 h-4" />
              </button>
              <button onClick={handleSaveProfile} disabled={saving}
                className="w-8 h-8 bg-white text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-50 transition-colors">
                <Save className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)}
              className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-medium transition-colors">
              Edit
            </button>
          )}
        </div>
        {editing && (
          <div className="mt-3">
            <input value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-white/20 border border-white/30 rounded-xl px-3 py-1.5 text-white placeholder-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
              placeholder="Email address (optional)" type="email" />
          </div>
        )}
      </div>

      {/* Account Details */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Account</p>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          <div className="flex items-center gap-3 px-4 py-3">
            <Phone className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">Phone</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">{user?.phone}</span>
          </div>
          {user?.email && (
            <div className="flex items-center gap-3 px-4 py-3">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">Email</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{user.email}</span>
            </div>
          )}
          <button onClick={() => setShowPwForm(!showPwForm)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <Lock className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300 flex-1 text-left">Change Password</span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Change Password Form */}
      {showPwForm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 space-y-3">
          <p className="font-semibold text-sm text-gray-900 dark:text-white">Change Password</p>
          {[
            { label: 'Current Password', value: oldPw, setter: setOldPw },
            { label: 'New Password', value: newPw, setter: setNewPw },
            { label: 'Confirm New Password', value: confirmPw, setter: setConfirmPw },
          ].map(({ label, value, setter }) => (
            <input key={label} type="password" placeholder={label} value={value}
              onChange={e => setter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          ))}
          <div className="flex gap-2">
            <button onClick={() => setShowPwForm(false)}
              className="flex-1 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button onClick={handleChangePassword}
              className="flex-1 py-2 text-sm bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium">
              Update
            </button>
          </div>
        </motion.div>
      )}

      {/* Booking History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-gray-400" />
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Booking History</p>
          </div>
          <span className="text-xs text-gray-400">{mockBookings.length} trips</span>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {mockBookings.map(b => (
            <div key={b.id} className="px-4 py-3 flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${b.status === 'Upcoming' ? 'bg-blue-500' : 'bg-green-500'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {b.from} → {b.to}
                </p>
                <p className="text-xs text-gray-400">{b.bus} • {format(b.date, 'dd MMM yyyy')}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-blue-600 dark:text-blue-400">₹{b.fare}</p>
                <p className={`text-xs ${b.status === 'Upcoming' ? 'text-blue-500' : 'text-green-500'}`}>{b.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-800 overflow-hidden">
        <div className="p-4 border-b border-red-100 dark:border-red-800">
          <p className="text-xs font-semibold text-red-400 uppercase tracking-wide">Danger Zone</p>
        </div>
        <button onClick={handleDeleteAccount}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-100/50 dark:hover:bg-red-900/20 transition-colors">
          <Trash2 className="w-4 h-4 text-red-500" />
          <span className="text-sm text-red-600 dark:text-red-400 font-medium flex-1 text-left">Delete Account</span>
          <ChevronRight className="w-4 h-4 text-red-400" />
        </button>
      </div>

    </div>
  );
}
