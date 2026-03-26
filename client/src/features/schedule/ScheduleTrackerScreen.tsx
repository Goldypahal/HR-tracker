import { Calendar, MapPin, Clock, ArrowRight, Plus, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useT } from '../../hooks/useT';
import { API_BASE_URL } from '../../api/config';
import { fetchWithTimeout } from '../../api/utils';

interface BusSchedule {
    id: number;
    sr_no: string;
    depot_name: string;
    source: string;
    destination: string;
    via: string;
    departure_time: string;
    service_type: string;
    operator: string;
    service_days: string;
}

export default function ScheduleTrackerScreen() {
    const { t } = useT();
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [schedules, setSchedules] = useState<BusSchedule[]>([]);

    useEffect(() => {
        const fetchSchedules = async () => {
            if (!from && !to) {
                setSchedules([]);
                return;
            }

            if (from.length > 0 && from.length < 2) return;
            if (to.length > 0 && to.length < 2) return;

            setIsLoading(true);
            try {
                const params = new URLSearchParams();
                if (from) params.append('source', from);
                if (to) params.append('destination', to);

                const response = await fetchWithTimeout(`${API_BASE_URL}/api/schedule?${params.toString()}`, { timeout: 5000 });
                if (response.ok) {
                    const data = await response.json();
                    setSchedules(data);
                }
            } catch (err) {
                console.error('Error fetching schedules:', err);
            } finally {
                setIsLoading(false);
            }
        };

        const debounceTimer = setTimeout(fetchSchedules, 500);
        return () => clearTimeout(debounceTimer);
    }, [from, to]);

    const filteredSchedules = schedules;

    return (
        <div className="min-h-screen bg-[#F8F9FA] dark:bg-slate-950 px-6 py-8 pb-32">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('schedule')}</h1>
                    <p className="text-sm text-gray-500">Scheduled services across Haryana</p>
                </div>
                <div className="w-12 h-12 bg-[#2196F3]/10 rounded-2xl flex items-center justify-center text-[#2196F3]">
                    <Calendar size={24} />
                </div>
            </div>

            {/* Search Form */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 mb-8 border border-gray-100 dark:border-white/5 space-y-4 shadow-xl shadow-[#2196F3]/5">
                <div className="relative">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500" />
                    <input
                        type="text"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        placeholder={t('from')}
                        className="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl border-none focus:ring-2 focus:ring-[#2196F3] text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all outline-none"
                    />
                </div>
                <div className="relative">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500" />
                    <input
                        type="text"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        placeholder={t('to')}
                        className="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl border-none focus:ring-2 focus:ring-[#2196F3] text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all outline-none"
                    />
                </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-gray-500">{t('searching')}</p>
                    </div>
                ) : filteredSchedules.length > 0 ? (
                    filteredSchedules.map(schedule => (
                        <div key={schedule.id} className="p-5 bg-white dark:bg-slate-900 rounded-[2rem] border border-gray-100 dark:border-white/5 relative group hover:shadow-lg transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${schedule.service_type?.includes('Express') ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20' :
                                        schedule.service_type?.includes('Volvo') ? 'bg-purple-100 text-purple-600 dark:bg-purple-500/20' :
                                            'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300'
                                    }`}>
                                    {schedule.service_type || 'Ordinary'}
                                </span>
                                <span className="text-xs font-medium text-gray-400">{schedule.service_days || 'Daily'}</span>
                            </div>

                            <div className="flex items-center justify-between mb-4 mt-2">
                                <div>
                                    <p className="text-2xl font-black text-gray-800 dark:text-gray-100">{schedule.departure_time}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{schedule.source}</p>
                                </div>
                                <div className="flex flex-col items-center flex-1 px-4">
                                    <div className="w-full h-px border-t-2 border-dashed border-gray-200 dark:border-gray-700 relative">
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-900 p-1 text-[#2196F3]">
                                            <ArrowRight size={14} />
                                        </div>
                                    </div>
                                    <span className="text-[11px] font-bold text-[#2196F3] mt-2">{schedule.operator}</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-black text-gray-800 dark:text-gray-100">--:--</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{schedule.destination}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-white/5 mt-2">
                                <div className="flex gap-4">
                                    <p className="text-sm text-gray-500 w-48 truncate" title={schedule.via}>Via: {schedule.via}</p>
                                </div>
                                <button className="text-xs font-bold text-[#2196F3] flex items-center gap-1">
                                    <Info size={14} />
                                    Details
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-[#2196F3]/50">
                            <MapPin size={32} />
                        </div>
                        <p className="text-gray-900 dark:text-white font-bold text-lg">{t('search')}</p>
                        <p className="text-gray-500 mt-1 max-w-xs mx-auto">Enter source and destination above to see the real-time schedule</p>
                    </div>
                )}
            </div>

            {/* Admin Add Fab */}
            <button className="fixed bottom-28 right-6 w-14 h-14 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-20">
                <Plus size={28} />
            </button>
        </div>
    );
}
