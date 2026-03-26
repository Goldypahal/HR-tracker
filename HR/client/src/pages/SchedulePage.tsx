// src/pages/SchedulePage.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ArrowRight } from 'lucide-react';
import Layout from '../components/layout/Layout';
import CityInput from '../components/shared/CityInput';
import { scheduleApi } from '../api/services';
import type { Schedule } from '../types';

export default function SchedulePage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async () => {
    setLoading(true);
    try {
      const { data } = await scheduleApi.getAll(from, to);
      setSchedules(data);
      setSearched(true);
    } catch {
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Scheduled Bus Tracker">
      <div className="bg-blue-700 dark:bg-blue-900 px-4 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 space-y-3">
          <CityInput label="From" value={from} onChange={setFrom} />
          <CityInput label="To" value={to} onChange={setTo} />
          <button onClick={search} disabled={loading}
            className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Clock size={16} />}
            View Timetable
          </button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {!searched && <div className="text-center py-16 text-gray-400"><Clock size={48} className="mx-auto mb-3 opacity-30" /><p>Search to view bus timetables</p></div>}
        {schedules.map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-blue-700 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm">{s.busNumber}</span>
                {s.isAC && <span className="px-1.5 py-0.5 bg-white/20 text-white text-[10px] rounded">AC</span>}
              </div>
              <span className="text-white font-bold text-base">₹{s.fare}</span>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="font-semibold text-sm">{s.fromCity}</span>
                <ArrowRight size={14} className="text-gray-400" />
                <span className="font-semibold text-sm">{s.toCity}</span>
                <span className="ml-auto text-xs text-gray-400">{s.daysOfWeek}</span>
              </div>
              <p className="text-xs text-gray-400 mb-2">Departure times</p>
              <div className="flex flex-wrap gap-2">
                {(Array.isArray(s.stops) ? [s.departureTime] : [s.departureTime]).map((t, ti) => (
                  <span key={ti} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium">{t}</span>
                ))}
              </div>
              {s.stops?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-gray-400 mb-1.5">Via</p>
                  <div className="flex flex-wrap gap-1.5">
                    {s.stops.map((stop: string, si: number) => (
                      <span key={si} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-xs">{stop}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}
