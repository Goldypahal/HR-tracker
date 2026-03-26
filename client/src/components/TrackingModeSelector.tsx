import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation, Bus, X } from 'lucide-react';

const TrackingModeSelector = ({ onSelectMode }) => {
    const [isVisible, setIsVisible] = useState(() => !localStorage.getItem('hr_tracking_mode_selected'));

    React.useEffect(() => {
        const handleReset = () => {
            setIsVisible(true);
            localStorage.removeItem('hr_tracking_mode_selected');
        };
        window.addEventListener('reset-tracking-mode', handleReset);
        return () => window.removeEventListener('reset-tracking-mode', handleReset);
    }, []);

    const handleSelect = (mode) => {
        setIsVisible(false);
        localStorage.setItem('hr_tracking_mode_selected', 'true');
        onSelectMode(mode);
    };

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full border border-slate-700"
                >
                    <div className="p-6 text-center">
                        <div className="mx-auto w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mb-4">
                            <Bus className="w-8 h-8 text-amber-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                            Welcome to HR Tracker
                        </h2>
                        <p className="text-slate-600 dark:text-gray-300 mb-8">
                            Are you currently traveling inside a Haryana Roadways bus?
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={() => handleSelect('GPS')}
                                className="w-full py-4 px-6 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-amber-500/25"
                            >
                                <Navigation className="w-5 h-5" />
                                <span>Yes, I'm inside the bus</span>
                            </button>

                            <button
                                onClick={() => handleSelect('REMOTE')}
                                className="w-full py-4 px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white font-semibold rounded-xl flex items-center justify-center gap-3 transition-colors"
                            >
                                <Bus className="w-5 h-5" />
                                <span>No, track a bus remotely</span>
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default TrackingModeSelector;
