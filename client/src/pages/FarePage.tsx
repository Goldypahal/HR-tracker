import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, Calculator, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CityAutocomplete from '../components/CityAutocomplete';
import { useT } from '../hooks/useT';

const FarePage = () => {
    const navigate = useNavigate();
    const { t } = useT();
    const [from, setFrom] = useState<string>('');
    const [to, setTo] = useState<string>('');
    const [fare, setFare] = useState<number | null>(null);

    const calculateFare = () => {
        if (from && to) {
            const base = 50;
            const variance = (from.length + to.length) * 5;
            setFare(base + variance);
        }
    };

    return (
        <div className="relative w-full h-full bg-[#f8f9fa] dark:bg-slate-950 flex flex-col pointer-events-auto">
            <header className="p-4 border-b border-gray-100 dark:border-white/10 flex items-center gap-4 bg-white dark:bg-slate-900/50 backdrop-blur-md">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-gray-600 dark:text-white"
                >
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-xl font-bold flex items-center gap-2 text-gray-800 dark:text-white">
                    <CreditCard className="text-amber-500" />
                    {t('fare')}
                </h1>
            </header>

            <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-md mx-auto space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-white/5 shadow-xl">
                        <div className="space-y-4">
                            <CityAutocomplete
                                label={t('from')}
                                value={from}
                                onChange={setFrom}
                                icon={MapPin}
                                colorClass="text-amber-500"
                                placeholder="Enter source city"
                                className="bg-gray-50 dark:bg-slate-800"
                            />

                            <CityAutocomplete
                                label={t('to')}
                                value={to}
                                onChange={setTo}
                                icon={MapPin}
                                colorClass="text-red-500"
                                placeholder="Enter destination city"
                                className="bg-gray-50 dark:bg-slate-800"
                            />

                            <button
                                onClick={calculateFare}
                                className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 mt-4"
                            >
                                <Calculator size={20} />
                                {t('calculate_fare')}
                            </button>
                        </div>
                    </div>

                    {fare !== null && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/30 p-6 rounded-2xl text-center"
                        >
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Estimated Fare</p>
                            <h2 className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">₹{fare}</h2>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Does not include AC charges</p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FarePage;
