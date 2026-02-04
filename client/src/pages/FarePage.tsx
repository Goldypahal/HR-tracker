import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, MapPin, Calculator } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CityAutocomplete from '../components/CityAutocomplete';

const FarePage = () => {
    const navigate = useNavigate();
    const [from, setFrom] = useState<string>('');
    const [to, setTo] = useState<string>('');
    const [fare, setFare] = useState<number | null>(null);

    const calculateFare = () => {
        // Mock fake calculation
        if (from && to) {
            // Simple distance logic mock: varying fare based on string length "hash" to be deterministic but seemingly random
            const base = 50;
            const variance = (from.length + to.length) * 5;
            setFare(base + variance);
        }
    };

    return (
        <div className="relative w-full h-full bg-slate-900 text-white flex flex-col pointer-events-auto">
            <header className="p-4 border-b border-white/10 flex items-center gap-4 bg-slate-800/50 backdrop-blur-md">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold flex items-center gap-2">
                    <CreditCard className="text-amber-500" />
                    Check Bus Fare
                </h1>
            </header>

            <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-md mx-auto space-y-6">
                    <div className="bg-slate-800 p-6 rounded-2xl border border-white/5 shadow-xl">
                        <div className="space-y-4">

                            <CityAutocomplete
                                label="From"
                                value={from}
                                onChange={setFrom}
                                icon={MapPin}
                                colorClass="text-amber-500"
                                placeholder="Enter source city"
                            />

                            <CityAutocomplete
                                label="To"
                                value={to}
                                onChange={setTo}
                                icon={MapPin}
                                colorClass="text-red-500"
                                placeholder="Enter destination city"
                            />

                            <button
                                onClick={calculateFare}
                                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 mt-4"
                            >
                                <Calculator size={20} />
                                Calculate Fare
                            </button>
                        </div>
                    </div>

                    {fare !== null && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 p-6 rounded-2xl text-center"
                        >
                            <p className="text-gray-300 text-sm mb-1">Estimated Fare</p>
                            <h2 className="text-4xl font-bold text-green-400">₹{fare}</h2>
                            <p className="text-xs text-gray-400 mt-2">Does not include AC charges</p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FarePage;
