import { useState } from 'react';
import { BookOpen, Calendar, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import CityAutocomplete from '../components/CityAutocomplete';

const BookingPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');

    return (
        <div className="relative w-full h-full bg-slate-950/80 backdrop-blur-xl p-8 overflow-y-auto pt-20 pointer-events-auto">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                    <button
                        onClick={() => navigate('/')}
                        className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <ArrowRight size={20} className="text-white rotate-180" />
                    </button>
                    <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                        <BookOpen size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">{t('book_tickets')}</h1>
                        <p className="text-gray-400">Reserve seats for long route express buses</p>
                    </div>
                </div>

                <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <BookOpen size={120} className="text-white" />
                    </div>

                    <div className="flex items-center gap-8 border-b border-white/5 pb-8">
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
                                            label="From City"
                                            value={from}
                                            onChange={setFrom}
                                            colorClass="text-blue-500"
                                            placeholder="Departure City"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <CityAutocomplete
                                            label="To City"
                                            value={to}
                                            onChange={setTo}
                                            colorClass="text-blue-500"
                                            placeholder="Destination City"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Journey Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input type="date" className="w-full bg-slate-800 border border-white/5 rounded-xl p-4 pl-12 text-white outline-none focus:border-blue-500 transition-all" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Passengers</label>
                                        <div className="relative">
                                            <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <select className="w-full bg-slate-800 border border-white/5 rounded-xl p-4 pl-12 text-white outline-none focus:border-blue-500 transition-all appearance-none">
                                                <option>1 Passenger</option>
                                                <option>2 Passengers</option>
                                                <option>3 Passengers</option>
                                                <option>4 Passengers</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setStep(2)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-xl font-bold text-white transition-all shadow-lg active:scale-98 mt-4"
                                >
                                    Search Available Buses
                                </button>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6 text-center py-20"
                            >
                                <CheckCircle2 size={64} className="mx-auto text-emerald-500 mb-4" />
                                <h2 className="text-2xl font-bold">Feature Coming Soon!</h2>
                                <p className="text-gray-400">Electronic seat selection and integration with HR Online portal is under maintenance.</p>
                                <button onClick={() => setStep(1)} className="text-blue-500 font-bold hover:underline mt-4">Go Back</button>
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
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${done ? 'bg-emerald-500 text-white' : active ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-600'
            }`}>
            {done ? <CheckCircle2 size={16} /> : num}
        </div>
        <span className={`text-sm font-bold ${active ? 'text-white' : 'text-gray-600'}`}>{label}</span>
    </div>
);

export default BookingPage;
