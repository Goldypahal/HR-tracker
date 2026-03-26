// src/pages/ComplaintsPage.tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import { complaintApi } from '../api/services';
import type { Complaint } from '../types';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [busNo, setBusNo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    complaintApi.getAll().then(r => setComplaints(r.data)).catch(() => {});
  }, []);

  const submit = async () => {
    if (!title || !desc) { toast.error('Title and description required'); return; }
    setSubmitting(true);
    try {
      const { data } = await complaintApi.create({ title, description: desc, busNumber: busNo || undefined });
      setComplaints(prev => [data, ...prev]);
      setShowForm(false);
      setTitle(''); setDesc(''); setBusNo('');
      toast.success('Complaint registered successfully');
    } catch {
      toast.error('Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = (s: string) =>
    s === 'Resolved' ? 'text-green-600 bg-green-50 border-green-200' :
    s === 'Under Review' ? 'text-orange-600 bg-orange-50 border-orange-200' :
    'text-gray-500 bg-gray-50 border-gray-200';

  return (
    <Layout title="Complaints">
      <div className="px-4 py-4">
        <button onClick={() => setShowForm(true)}
          className="w-full py-3 rounded-xl bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 mb-4">
          <Plus size={16} /> Register New Complaint
        </button>

        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 shadow-sm border border-blue-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">New Complaint</h3>
                <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
              </div>
              <div className="space-y-3">
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title (e.g. Bus arrived late)"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input value={busNo} onChange={e => setBusNo(e.target.value)} placeholder="Bus number (optional)"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Describe the issue in detail"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button onClick={submit} disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold text-sm disabled:opacity-60">
                  {submitting ? 'Submitting…' : 'Submit Complaint'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {complaints.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <AlertCircle size={48} className="mx-auto mb-3 opacity-30" />
            <p>No complaints registered yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-sm text-gray-800 dark:text-gray-100">{c.title}</p>
                  <span className={`flex-shrink-0 px-2 py-0.5 rounded border text-[10px] font-medium ${statusColor(c.status)}`}>{c.status}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{c.description}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  {c.busNumber && <span>🚌 {c.busNumber}</span>}
                  <span>{format(new Date(c.createdAt), 'dd MMM yyyy')}</span>
                </div>
                {c.resolution && (
                  <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg flex gap-2">
                    <span className="text-green-500 text-xs mt-0.5">✓</span>
                    <p className="text-xs text-green-700 dark:text-green-300">{c.resolution}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
