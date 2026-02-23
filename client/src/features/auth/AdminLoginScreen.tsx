import { motion } from 'framer-motion';
import { Phone, Lock, Hash, ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function AdminLoginScreen() {
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [mobile, setMobile] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [otp, setOtp] = useState('');
    const navigate = useNavigate();

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (mobile && employeeId) setIsOtpSent(true);
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        navigate('/admin');
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl -mr-40 -mt-40 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-600/5 rounded-full blur-3xl -ml-40 -mb-40 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md space-y-8 relative z-10"
            >
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-600 rounded-[2rem] transform rotate-3 shadow-2xl shadow-orange-500/30 mb-6 ring-4 ring-white dark:ring-slate-900">
                        <ShieldCheck size={40} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Admin Portal</h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
                        Secure Gateway for Roadways Personnel
                    </p>
                </div>

                <div className="mt-8 bg-white dark:bg-slate-900 shadow-[0_30px_60px_rgba(0,0,0,0.08)] dark:shadow-none rounded-[3rem] p-10 border border-slate-100 dark:border-white/5 relative">
                    {!isOtpSent ? (
                        <form className="space-y-6" onSubmit={handleSendOtp}>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Personnel Code
                                </label>
                                <div className="relative group">
                                    <Hash size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={employeeId}
                                        onChange={(e) => setEmployeeId(e.target.value)}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-orange-600/20 focus:bg-white dark:focus:bg-slate-800 dark:text-white transition-all outline-none font-bold"
                                        placeholder="HRW-ID-XXXX"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Registered Mobile
                                </label>
                                <div className="relative group">
                                    <Phone size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
                                    <input
                                        type="tel"
                                        required
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-orange-600/20 focus:bg-white dark:focus:bg-slate-800 dark:text-white transition-all outline-none font-bold"
                                        placeholder="Verification Number"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-slate-900 dark:bg-orange-600 text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-black shadow-xl transition-all active:scale-[0.98] group tracking-wider"
                            >
                                AUTHORIZE
                                <ArrowRight size={18} strokeWidth={3} className="transition-transform group-hover:translate-x-1" />
                            </button>
                        </form>
                    ) : (
                        <form className="space-y-6" onSubmit={handleLogin}>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Admin Vault Key
                                </label>
                                <div className="relative group">
                                    <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-orange-600/20 dark:text-white font-black tracking-[0.5em] transition-all outline-none text-center"
                                        placeholder="000000"
                                    />
                                </div>
                                <div className="flex justify-between items-center mt-4 px-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsOtpSent(false)}
                                        className="text-[10px] font-black text-orange-600 uppercase tracking-widest hover:underline"
                                    >
                                        Edit Profile
                                    </button>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                        Valid for 2:00
                                    </span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-orange-600 text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-black shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98]"
                            >
                                ENTER DASHBOARD
                            </button>
                        </form>
                    )}
                </div>

                <div className="flex items-center justify-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    <ShieldCheck size={14} className="text-orange-500" />
                    <span>Secure Admin End</span>
                </div>
            </motion.div>
        </div>
    );
}
