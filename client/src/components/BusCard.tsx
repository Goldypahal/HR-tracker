import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Clock, Navigation, Users } from 'lucide-react';

interface Bus {
    id: string;
    busNo?: string;
    status?: 'delayed' | 'active' | 'inactive';
    route?: string;
    eta?: string;
    nextStop?: string;
    speed?: number;
    occupancy?: number;
}

interface BusCardProps {
    bus: Bus | null;
    onClose: () => void;
}

const BusCard: React.FC<BusCardProps> = ({ bus, onClose }) => {
    return (
        <AnimatePresence>
            {bus && (
                <motion.div
                    key={bus.id}
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-secondary/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50"
                >

                    {/* Header */}
                    <div className="p-4 bg-primary/50 flex justify-between items-start border-b border-white/5">
                        <div>
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                {bus.busNo || 'Bus'}
                                <span className={`text-xs px-2 py-0.5 rounded-full border ${bus.status === 'delayed'
                                        ? 'bg-danger/10 text-danger border-danger/20'
                                        : bus.status === 'active'
                                            ? 'bg-success/10 text-success border-success/20'
                                            : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                                    }`}>
                                    {bus.status || 'Unknown'}
                                </span>
                            </h2>
                            <p className="text-sm text-gray-400">{bus.route}</p>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-4 space-y-4">

                        {/* ETA */}
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-accent/10 rounded-lg text-accent">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Next Stop ETA</p>
                                <p className="text-sm font-semibold text-white">
                                    {bus.eta || 'â€”'}{' '}
                                    <span className="text-gray-500 font-normal">
                                        ({bus.nextStop || 'N/A'})
                                    </span>
                                </p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <div className="flex items-center gap-2 mb-1 text-gray-400">
                                    <Navigation size={14} />
                                    <span className="text-xs">Speed</span>
                                </div>
                                <p className="text-lg font-bold text-white">
                                    {bus.speed ?? '--'}
                                    <span className="text-xs font-normal text-gray-500"> km/h</span>
                                </p>
                            </div>

                            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <div className="flex items-center gap-2 mb-1 text-gray-400">
                                    <Users size={14} />
                                    <span className="text-xs">Occupancy</span>
                                </div>
                                <p className="text-lg font-bold text-white">
                                    {bus.occupancy ?? '--'}%
                                </p>
                            </div>
                        </div>

                        {/* CTA */}
                        <button className="w-full py-3 bg-accent text-primary font-bold rounded-xl hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20">
                            Track Details
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default BusCard;
