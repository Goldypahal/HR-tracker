import { motion } from 'framer-motion';
import { Phone, Lock, Hash, ArrowRight, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store';
import { API_BASE_URL } from '../../api/config';

export default function AdminLoginScreen() {
    const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
    const [mobile, setMobile] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [otp, setOtp] = useState('');
    const [devOtp, setDevOtp] = useState(''); // OTP returned by server in dev mode
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // ── Step 1: Send OTP ─────────────────────────────────────────────────────
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: mobile }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
            // Server returns the OTP directly in dev mode
            if (data.otp) {
                setDevOtp(data.otp);
                setOtp(data.otp); // pre-fill the field
            }
            setStep('otp');
        } catch (err: any) {
            setError(err.message || 'Network error. Make sure the server is running.');
        } finally {
            setIsLoading(false);
        }
    };

    // ── Step 2: Verify OTP & Login ───────────────────────────────────────────
    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: mobile, otp }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Invalid OTP');

            if (!data.user?.isAdmin && !data.user?.isStaff) {
                throw new Error('This phone number is not registered as authorized Haryana Roadways staff or depot admin.');
            }

            dispatch(setCredentials({
                user: {
                    id: data.user.id,
                    name: data.user.name || `Admin (${employeeId})`,
                    email: data.user.email || `${mobile}@hr.gov.in`,
                    phone: data.user.phone,
                    isAdmin: true,
                } as any,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
            }));

            navigate('/admin');
        } catch (err: any) {
            setError(err.message || 'Verification failed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
            {/* Background blobs */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -mr-40 -mt-40 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -ml-40 -mb-40 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md space-y-6 relative z-10"
            >
                {/* Header */}
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-[2rem] transform rotate-3 shadow-2xl shadow-primary/30 mb-6 ring-4 ring-white dark:ring-slate-900">
                        <ShieldCheck size={40} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Admin Portal</h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
                        Secure Gateway for Roadways Personnel
                    </p>
                </div>

                {/* Dev credentials hint */}
                <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl px-5 py-4 flex gap-3 items-start">
                    <AlertCircle size={16} className="text-amber-500 mt-0.5 shrink-0" />
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400 space-y-1">
                        <p className="font-black uppercase tracking-wider">Dev Mode Credentials</p>
                        <p>📞 Mobile: <span className="font-mono">any 10-digit number</span></p>
                        <p>🪪 Employee ID: <span className="font-mono">any value (e.g. HRW-001)</span></p>
                        <p>🔑 OTP: <span className="font-mono">123456</span> (auto-generated in dev)</p>
                        <p className="text-amber-600 dark:text-amber-500 mt-1">⚠ Your account must also have <code>is_admin = true</code> in the DB, or use a first-time number to auto-create one.</p>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl px-5 py-4 flex gap-3 items-center"
                    >
                        <AlertCircle size={16} className="text-red-500 shrink-0" />
                        <p className="text-xs font-bold text-red-600 dark:text-red-400">{error}</p>
                    </motion.div>
                )}

                {/* Form card */}
                <div className="bg-white dark:bg-slate-900 shadow-[0_30px_60px_rgba(0,0,0,0.08)] dark:shadow-none rounded-[3rem] p-10 border border-slate-100 dark:border-white/5">

                    {/* ── Step 1: Credentials ── */}
                    {step === 'credentials' && (
                        <form className="space-y-6" onSubmit={handleSendOtp}>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Personnel Code
                                </label>
                                <div className="relative group">
                                    <Hash size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        value={employeeId}
                                        onChange={(e) => setEmployeeId(e.target.value)}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all outline-none font-bold"
                                        placeholder="e.g. HRW-001"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Registered Mobile
                                </label>
                                <div className="relative group">
                                    <Phone size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="tel"
                                        required
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all outline-none font-bold"
                                        placeholder="9876543210"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-slate-900 dark:bg-primary text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-black shadow-xl transition-all active:scale-[0.98] group tracking-wider disabled:opacity-60"
                            >
                                {isLoading ? <Loader2 size={20} className="animate-spin" /> : <>SEND OTP <ArrowRight size={18} strokeWidth={3} className="transition-transform group-hover:translate-x-1" /></>}
                            </button>
                        </form>
                    )}

                    {/* ── Step 2: OTP ── */}
                    {step === 'otp' && (
                        <form className="space-y-6" onSubmit={handleVerifyOtp}>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-2">
                                    Admin Vault Key (OTP)
                                </label>
                                <div className="relative group">
                                    <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/, ''))}
                                        className="w-full pl-14 pr-4 py-5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border-2 border-transparent focus:border-primary/20 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-black tracking-[0.5em] transition-all outline-none text-center"
                                        placeholder="123456"
                                        autoFocus
                                    />
                                </div>
                                <div className="flex justify-between items-center mt-4 px-2">
                                    <button
                                        type="button"
                                        onClick={() => { setStep('credentials'); setOtp(''); setDevOtp(''); setError(''); }}
                                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                                    >
                                        ← Change Details
                                    </button>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                        Sent to {mobile}
                                    </span>
                                </div>
                                {devOtp && (
                                    <div className="mt-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-4 py-2 text-center">
                                        <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                                            Dev OTP: <span className="font-mono tracking-widest">{devOtp}</span> (auto-filled ✓)
                                        </p>
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || otp.length !== 6}
                                className="w-full bg-primary text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-black shadow-lg shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-60"
                            >
                                {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'ENTER DASHBOARD'}
                            </button>
                        </form>
                    )}
                </div>

                <div className="flex items-center justify-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                    <ShieldCheck size={14} className="text-primary" />
                    <span>Secure Admin Portal</span>
                </div>
            </motion.div>
        </div>
    );
}
