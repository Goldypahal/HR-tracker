// src/pages/SearchPage.tsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Search, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import CityInput from '../components/shared/CityInput';
import { routeApi, userApi } from '../api/services';
import type { RouteResult } from '../types';

export default function SearchPage() {
  const [params] = useSearchParams();
  const [from, setFrom] = useState(params.get('from') ?? '');
  const [to, setTo] = useState(params.get('to') ?? '');
  const [results, setResults] = useState<RouteResult[]>([]);
  const [isNearest, setIsNearest] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (params.get('from') && params.get('to')) search();
  }, []);

  const search = async () => {
    if (!from || !to) { toast.error('Enter both cities'); return; }
    setLoading(true);
    try {
      const { data } = await routeApi.search(from, to);
      setResults(data.results);
      setIsNearest(data.isNearest);
      setSearched(true);
      await userApi.addRecentRoute(from, to).catch(() => {});
    } catch {
      toast.error('Search failed. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const swap = () => { setFrom(to); setTo(from); };

  return (
    <Layout title="Search Routes">
      <div className="bg-blue-700 dark:bg-blue-900 px-4 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 space-y-3">
          <CityInput label="From" value={from} onChange={setFrom} placeholder="Origin city" />
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <button onClick={swap} className="w-8 h-8 rounded-full border-2 border-blue-600 flex items-center justify-center text-blue-600 hover:bg-blue-50">
              <ArrowLeftRight size={14} />
            </button>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>
          <CityInput label="To" value={to} onChange={setTo} placeholder="Destination city" />
          <button
            onClick={search}
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : <Search size={16} />}
            {loading ? 'Searching…' : 'Search Buses'}
          </button>
        </div>
      </div>

      <div className="px-4 py-4">
        {!searched && !loading && (
          <div className="text-center py-16 text-gray-400">
            <Search size={48} className="mx-auto mb-3 opacity-30" />
            <p>Enter origin and destination</p>
          </div>
        )}

        {searched && !loading && results.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <Search size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium text-gray-600 dark:text-gray-300">No buses found</p>
            <p className="text-sm mt-1">Try nearby cities</p>
          </div>
        )}

        {isNearest && results.length > 0 && (
          <div className="flex items-start gap-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 rounded-xl p-3 mb-4">
            <Info size={16} className="text-orange-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-orange-700 dark:text-orange-300">
              No direct route found. Showing nearest available routes.
              {results[0]?.distanceKm && ` (~${results[0].distanceKm} km away)`}
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">{results.length} bus{results.length > 1 ? 'es' : ''} found</p>
            {results.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${r.isAC ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                    {r.busNumber}
                  </span>
                  {r.isAC && <span className="px-2 py-0.5 bg-blue-700 text-white text-[10px] font-bold rounded">AC</span>}
                  <span className={`ml-auto px-2 py-0.5 rounded text-[10px] font-medium border ${r.status === 'On Time' ? 'border-green-300 text-green-600 bg-green-50' : 'border-orange-300 text-orange-600 bg-orange-50'}`}>
                    {r.status}
                  </span>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{r.departureTime}</p>
                    <p className="text-xs text-gray-400">{r.fromCity?.split(',')[0]}</p>
                  </div>
                  <div className="flex-1 mx-4 text-center">
                    <p className="text-xs text-gray-400 mb-1">
                      {r.arrivalTime && r.departureTime
                        ? (() => { const [dh, dm] = r.departureTime.split(':').map(Number); const [ah, am] = r.arrivalTime.split(':').map(Number); const diff = (ah * 60 + am) - (dh * 60 + dm); return `${Math.floor(diff / 60)}h ${diff % 60}m`; })()
                        : '—'}
                    </p>
                    <div className="relative h-px bg-gray-200 dark:bg-gray-700">
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm">🚌</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{r.arrivalTime}</p>
                    <p className="text-xs text-gray-400">{r.toCity?.split(',')[0]}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-400">{r.availableSeats} seats available</p>
                  <p className="text-lg font-bold text-blue-700">₹{r.fare}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
