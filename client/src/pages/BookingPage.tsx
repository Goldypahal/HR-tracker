import { useState } from 'react';
import { BookOpen, Calendar, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useT } from '../hooks/useT';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { useNavigate } from 'react-router-dom';
import CityAutocomplete from '../components/CityAutocomplete';
import { API_BASE_URL } from '../api/config';

const BookingPage = () => {
    const { t } = useT();
    const { user } = useSelector((state: RootState) => state.auth);
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [fareParams, setFareParams] = useState<any>(null);

    return (
        <div className="relative w-full h-full bg-[#f8f9fa] dark:bg-slate-950 px-8 overflow-y-auto pt-20 pointer-events-auto">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-4 border-b border-gray-100 dark:border-white/10 pb-6">
                    <button
                        onClick={() => navigate('/')}
                        className="p-3 bg-white dark:bg-slate-800 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors border border-gray-200 dark:border-white/5 shadow-sm"
                    >
                        <ArrowRight size={20} className="text-gray-600 dark:text-white rotate-180" />
                    </button>
                    <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                        <BookOpen size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{t('book_tickets')}</h1>
                        <p className="text-gray-500 dark:text-gray-400">Reserve seats for long route express buses</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-white/5 rounded-3xl p-8 shadow-2xl space-y-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <BookOpen size={120} className="text-gray-400 dark:text-white" />
                    </div>

                    <div className="flex items-center gap-8 border-b border-gray-100 dark:border-white/5 pb-8">
                        <StepItem num={1} label="Search" active={step === 1} done={step > 1} />
                        <ArrowRight size={16} className="text-gray-600" />
                        <StepItem num={2} label="Seats" active={step === 2} done={step > 2} />
                        <ArrowRight size={16} className="text-gray-600" />
                        <StepItem num={3} label="Payment" active={step === 3} done={step > 3} />
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <CityAutocomplete
                                            label={t('from')}
                                            value={from}
                                            onChange={setFrom}
                                            colorClass="text-blue-500"
                                            placeholder="Departure City"
                                            className="bg-gray-50 dark:bg-slate-800"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <CityAutocomplete
                                            label={t('to')}
                                            value={to}
                                            onChange={setTo}
                                            colorClass="text-blue-500"
                                            placeholder="Destination City"
                                            className="bg-gray-50 dark:bg-slate-800"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Journey Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input type="date" className="w-full bg-gray-50 dark:bg-slate-800 border-none rounded-xl p-4 pl-12 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Passengers</label>
                                        <div className="relative">
                                            <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <select className="w-full bg-gray-50 dark:bg-slate-800 border-none rounded-xl p-4 pl-12 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none font-bold">
                                                <option>1 Passenger</option>
                                                <option>2 Passengers</option>
                                                <option>3 Passengers</option>
                                                <option>4 Passengers</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={async () => {
                                        if (!from || !to) return;
                                        setStep(2);
                                        const res = await fetch(`${API_BASE_URL}/api/fare?source=${from}&destination=${to}`);
                                        const data = await res.json();
                                        setFareParams(data);
                                    }}
                                    className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-xl font-bold text-white transition-all shadow-lg active:scale-98 mt-4"
                                >
                                    Get Fare & Availability
                                </button>
                            </motion.div>
                        )}

                        {step === 2 && fareParams && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6 text-center py-10"
                            >
                                <div className="p-8 bg-blue-500/10 border border-blue-500/20 rounded-3xl inline-block mb-4">
                                    <h2 className="text-4xl font-black text-gray-800 dark:text-white">₹{fareParams.fare_amount}</h2>
                                    <p className="text-blue-400 font-bold uppercase tracking-widest text-xs mt-2">Total Fare</p>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{fareParams.source} <ArrowRight className="inline mx-2 text-gray-500" size={18} /> {fareParams.destination}</h3>
                                <p className="text-gray-400 mb-8">Digital Ticket generated via HR Online Gateway.</p>

                                <button
                                    onClick={async () => {
                                        setIsProcessing(true);
                                        const res = await fetch(`${API_BASE_URL}/api/tickets`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                user_id: user ? (user as any).email : 'guest',
                                                source: fareParams.source,
                                                destination: fareParams.destination,
                                                fare_amount: fareParams.fare_amount
                                            })
                                        });
                                        const data = await res.json();
                                        setIsProcessing(false);
                                        if (data.success) {
                                            navigate('/ticket', { state: { ticket: data.ticket } });
                                        }
                                    }}
                                    disabled={isProcessing}
                                    className="w-full bg-emerald-500 hover:bg-emerald-600 py-4 rounded-xl font-bold text-white transition-all shadow-xl shadow-emerald-500/20 active:scale-98 disabled:opacity-50"
                                >
                                    {isProcessing ? 'Processing Payment...' : 'Confirm & Pay'}
                                </button>
                                <button onClick={() => setStep(1)} className="text-slate-400 font-bold hover:text-blue-500 mt-4 border-b border-transparent hover:border-blue-500 transition-all pb-1">Cancel</button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

interface StepItemProps {
    num: number;
    label: string;
    active: boolean;
    done: boolean;
}

const StepItem = ({ num, label, active, done }: StepItemProps) => (
    <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${done ? 'bg-emerald-500 text-white' : active ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-600'
            }`}>
            {done ? <CheckCircle2 size={16} /> : num}
        </div>
        <span className={`text-sm font-bold ${active ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'}`}>{label}</span>
    </div>
);

export default BookingPage;
