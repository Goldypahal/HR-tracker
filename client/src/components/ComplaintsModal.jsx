import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, User, Bus, CheckCircle, Clock } from 'lucide-react';

const MOCK_COMPLAINTS = [
    { id: 1, type: 'DRIVER', title: 'Rash Driving on Route 201', desc: 'Driver was speeding near Rohtak bypass.', date: '2 hrs ago', status: 'PENDING', severity: 'HIGH' },
    { id: 2, type: 'BUS', title: 'AC Cooling Issue', desc: 'Bus HR-55-1234 A/C not effective in rear seats.', date: '5 hrs ago', status: 'RESOLVED', severity: 'MEDIUM' },
    { id: 3, type: 'BUS', title: 'Dirty Seats', desc: 'Seats were dusty in morning shift.', date: '1 day ago', status: 'PENDING', severity: 'LOW' },
    { id: 4, type: 'DRIVER', title: 'Rude Behavior', desc: 'Conductor was rude to elderly passenger.', date: '2 days ago', status: 'RESOLVED', severity: 'HIGH' },
];

const severityStyles = {
    HIGH: 'text-red-400',
    MEDIUM: 'text-amber-400',
    LOW: 'text-emerald-400'
};

const statusStyles = {
    RESOLVED: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    PENDING: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
};

const ComplaintsModal = ({ isOpen, onClose }) => {
    const [filter, setFilter] = useState('ALL'); // ALL, DRIVER, BUS

    const filteredComplaints = MOCK_COMPLAINTS.filter(c =>
        filter === 'ALL' ? true : c.type === filter
    );

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div
                className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                role="dialog"
                aria-modal="true"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-700 h-[80vh] flex flex-col"
                >
                    {/* Header */}
                    <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <AlertTriangle className="text-amber-500" />
                                Complaints & Feedback
                            </h2>
                            <p className="text-xs text-gray-400 mt-1">Manage feedback from passengers</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition-colors"
                            aria-label="Close complaints modal"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex bg-slate-800/50 p-1 m-4 rounded-xl border border-white/5 shrink-0 sticky top-[80px] z-10">
                        {['ALL', 'DRIVER', 'BUS'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setFilter(tab)}
                                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${filter === tab
                                    ? 'bg-slate-700 text-white shadow'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                {tab === 'ALL' ? 'All Issues' : tab === 'DRIVER' ? 'Driver Related' : 'Bus Condition'}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {filteredComplaints.length > 0 ? (
                            filteredComplaints.map(complaint => (
                                <motion.div
                                    key={complaint.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="bg-slate-800/30 border border-white/5 rounded-xl p-4 hover:bg-slate-800/50 transition-colors cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className={`p-1.5 rounded-lg ${complaint.type === 'DRIVER' ? 'bg-orange-500/10 text-orange-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                                {complaint.type === 'DRIVER' ? <User size={14} /> : <Bus size={14} />}
                                            </span>
                                            <h4 className="font-semibold text-white text-sm">{complaint.title}</h4>
                                        </div>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusStyles[complaint.status] || ''}`}>
                                            {complaint.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-300 mb-3">{complaint.desc}</p>
                                    <div className="flex items-center justify-between text-xs text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} /> {complaint.date}
                                        </span>
                                        <span className={`font-medium ${severityStyles[complaint.severity] || 'text-gray-400'}`}>
                                            {complaint.severity} Priority
                                        </span>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="text-center py-10 text-gray-500">
                                <CheckCircle size={48} className="mx-auto mb-2 opacity-20" />
                                <p>No complaints found in this category.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ComplaintsModal;
