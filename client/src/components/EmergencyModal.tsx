import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, PhoneCall, X } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

const COUNTDOWN_SECONDS = 8;
const EMERGENCY_NUMBER = '112';

const EmergencyModal = ({ isOpen, onClose }) => {
    const { t } = useTranslation();
    const [phase, setPhase] = useState<'confirm' | 'countdown' | 'calling'>('confirm');
    const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Reset state whenever modal opens/closes
    useEffect(() => {
        if (!isOpen) {
            resetState();
        }
    }, [isOpen]);

    const resetState = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setPhase('confirm');
        setCountdown(COUNTDOWN_SECONDS);
    };

    const startCountdown = () => {
        setPhase('countdown');
        setCountdown(COUNTDOWN_SECONDS);

        intervalRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current!);
                    callEmergency();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const callEmergency = () => {
        setPhase('calling');
        // Trigger the tel: link — works in mobile browsers / PWAs
        window.location.href = `tel:${EMERGENCY_NUMBER}`;
        // After a short delay, close the modal
        setTimeout(() => {
            onClose();
            resetState();
        }, 2000);
    };

    const handleCancel = () => {
        resetState();
        onClose();
    };

    const handleAbortCountdown = () => {
        resetState();
    };

    const progress = ((COUNTDOWN_SECONDS - countdown) / COUNTDOWN_SECONDS) * 100;
    const circumference = 2 * Math.PI * 44; // radius = 44 for 96px circle

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-red-950/80 backdrop-blur-lg">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="bg-slate-900 border-2 border-red-500 rounded-3xl p-8 max-w-sm w-full shadow-[0_0_50px_rgba(239,68,68,0.4)] text-center space-y-6"
                    >

                        {/* ── CONFIRM PHASE ── */}
                        {phase === 'confirm' && (
                            <>
                                <div className="relative mx-auto w-24 h-24 flex items-center justify-center bg-red-500/20 rounded-full">
                                    <motion.div
                                        animate={{ scale: [1, 1.2, 1] }}
                                        transition={{ repeat: Infinity, duration: 1 }}
                                        className="absolute inset-0 bg-red-500/30 rounded-full"
                                    />
                                    <ShieldAlert size={48} className="text-red-500 relative z-10" />
                                </div>

                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Emergency SOS</h2>
                                    <p className="text-sm text-gray-400">
                                        Pressing <strong className="text-red-400">Confirm SOS</strong> will start an 8-second countdown, then automatically call <strong className="text-red-400">112</strong>.
                                    </p>
                                </div>

                                <button
                                    onClick={startCountdown}
                                    className="w-full py-5 rounded-2xl font-black text-xl uppercase tracking-widest shadow-lg active:scale-95 transition-all bg-red-600 hover:bg-red-700 text-white"
                                >
                                    Confirm SOS
                                </button>

                                <button onClick={handleCancel} className="text-gray-500 text-sm hover:text-white transition-colors">
                                    Cancel
                                </button>
                            </>
                        )}

                        {/* ── COUNTDOWN PHASE ── */}
                        {phase === 'countdown' && (
                            <>
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Calling 112 in…</h2>
                                    <p className="text-xs text-gray-400">Press <strong>Cancel</strong> to abort</p>
                                </div>

                                {/* Circular countdown ring */}
                                <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
                                    <svg className="absolute inset-0 -rotate-90" width="112" height="112" viewBox="0 0 112 112">
                                        {/* background track */}
                                        <circle cx="56" cy="56" r="44" strokeWidth="6" stroke="#ef444422" fill="none" />
                                        {/* animated arc */}
                                        <motion.circle
                                            cx="56" cy="56" r="44"
                                            strokeWidth="6"
                                            stroke="#ef4444"
                                            fill="none"
                                            strokeLinecap="round"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={circumference - (circumference * (COUNTDOWN_SECONDS - countdown) / COUNTDOWN_SECONDS)}
                                            style={{ transition: 'stroke-dashoffset 1s linear' }}
                                        />
                                    </svg>
                                    <span className="text-5xl font-black text-red-400 tabular-nums">{countdown}</span>
                                </div>

                                <motion.div
                                    animate={{ opacity: [1, 0.4, 1] }}
                                    transition={{ repeat: Infinity, duration: 0.8 }}
                                    className="flex items-center justify-center gap-2 text-red-400 font-bold"
                                >
                                    <PhoneCall size={18} />
                                    <span>Dialing Emergency Services…</span>
                                </motion.div>

                                <button
                                    onClick={handleAbortCountdown}
                                    className="w-full py-4 rounded-2xl font-bold text-base uppercase tracking-widest border-2 border-gray-600 text-gray-300 hover:border-white hover:text-white active:scale-95 transition-all"
                                >
                                    Cancel Call
                                </button>
                            </>
                        )}

                        {/* ── CALLING PHASE ── */}
                        {phase === 'calling' && (
                            <>
                                <motion.div
                                    animate={{ scale: [1, 1.15, 1] }}
                                    transition={{ repeat: Infinity, duration: 0.7 }}
                                    className="mx-auto w-24 h-24 flex items-center justify-center bg-green-500/20 rounded-full border-2 border-green-500"
                                >
                                    <PhoneCall size={48} className="text-green-400" />
                                </motion.div>

                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Calling 112</h2>
                                    <p className="text-sm text-gray-400">Emergency services are being contacted. Stay safe.</p>
                                </div>
                            </>
                        )}

                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default EmergencyModal;
