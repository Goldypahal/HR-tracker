import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, PhoneCall, ShieldAlert, X } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

const EmergencyModal = ({ isOpen, onClose }) => {
    const { t } = useTranslation();
    const [sent, setSent] = useState(false);

    const triggerSOS = () => {
        setSent(true);
        // Simulate contacting police
        setTimeout(() => {
            alert(t('sos_msg'));
            onClose();
            setSent(false);
        }, 2000);
    };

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
                            <p className="text-sm text-gray-400">This will automatically contact the nearest police station with your live GPS location.</p>
                        </div>

                        <button
                            onClick={triggerSOS}
                            disabled={sent}
                            className={`w-full py-5 rounded-2xl font-black text-xl uppercase tracking-widest shadow-lg active:scale-95 transition-all ${sent ? 'bg-gray-600' : 'bg-red-600 hover:bg-red-700 text-white'
                                }`}
                        >
                            {sent ? 'Sending Signal...' : 'Confirm SOS'}
                        </button>

                        <button onClick={onClose} className="text-gray-500 text-sm hover:text-white transition-colors">
                            Cancel
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default EmergencyModal;
