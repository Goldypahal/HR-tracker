import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bus, Navigation, MapPin } from 'lucide-react';

const TrackingToggle = ({ onModeChange }) => {
    // Default to 'REMOTE' (false)
    const [isInsideBus, setIsInsideBus] = useState(() => {
        return localStorage.getItem('hr_tracking_mode') === 'GPS';
    });

    useEffect(() => {
        const mode = isInsideBus ? 'GPS' : 'REMOTE';
        localStorage.setItem('hr_tracking_mode', mode);
        onModeChange(mode);
    }, [isInsideBus, onModeChange]);

    return (
        <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-auto"
        >
            <div className="bg-slate-900/90 backdrop-blur-md p-1.5 rounded-full border border-white/10 shadow-2xl flex items-center relative">
                {/* Sliding Background */}
                <motion.div
                    initial={false}
                    animate={{ x: isInsideBus ? '100%' : '0%' }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute left-1.5 top-1.5 w-[140px] h-[44px] bg-amber-500 rounded-full z-0"
                />

                {/* Option 1: Remote Tracking */}
                <button
                    onClick={() => setIsInsideBus(false)}
                    className={`relative z-10 w-[140px] py-3 rounded-full flex items-center justify-center gap-2 text-sm font-bold transition-colors ${!isInsideBus ? 'text-slate-900' : 'text-gray-400 hover:text-white'
                        }`}
                >
                    <MapPin size={16} />
                    Remote View
                </button>

                {/* Option 2: Inside Bus */}
                <button
                    onClick={() => setIsInsideBus(true)}
                    className={`relative z-10 w-[140px] py-3 rounded-full flex items-center justify-center gap-2 text-sm font-bold transition-colors ${isInsideBus ? 'text-slate-900' : 'text-gray-400 hover:text-white'
                        }`}
                >
                    <Navigation size={16} />
                    Inside Bus
                </button>
            </div>
        </motion.div>
    );
};

export default TrackingToggle;
