import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus } from 'lucide-react';

const GoogleAccountSelectModal = ({ isOpen, onClose, onSelect }) => {
    if (!isOpen) return null;

    const accounts = [
        {
            name: 'Alex Jordan',
            email: 'alex.jordan@gmail.com',
            picture: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop'
        },
        {
            name: 'Rahul Sharma',
            email: 'rahul.sharma@example.com',
            picture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop'
        }
    ];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[10010] flex items-center justify-center bg-black/50 backdrop-blur-[1px]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="bg-white rounded-lg shadow-xl w-[400px] overflow-hidden border border-gray-200"
                >
                    {/* Header */}
                    <div className="p-6 pb-2 text-center relative">
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6 mx-auto mb-2" alt="Google" />
                        <h3 className="text-xl font-medium text-slate-800">Choose an account</h3>
                        <p className="text-sm text-slate-600">to continue to HR Tracker</p>
                    </div>

                    {/* Account List */}
                    <div className="py-2">
                        {accounts.map((acc, i) => (
                            <button
                                key={acc.email}
                                onClick={() => onSelect(acc)}
                                className="w-full px-8 py-3 flex items-center gap-4 hover:bg-slate-50 border-b border-transparent hover:border-slate-100 transition-colors text-left"
                            >
                                <img src={acc.picture} className="w-8 h-8 rounded-full object-cover" alt="pfp" />
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{acc.name}</p>
                                    <p className="text-xs text-slate-500">{acc.email}</p>
                                </div>
                            </button>
                        ))}

                        <button className="w-full px-8 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors text-left border-t border-gray-100">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-slate-600">
                                <UserPlus size={16} />
                            </div>
                            <p className="text-sm font-medium text-slate-800">Use another account</p>
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="p-6 pt-2 border-t border-gray-100 text-center">
                        <p className="text-xs text-slate-500 max-w-[280px] mx-auto leading-relaxed">
                            To continue, Google will share your name, email address, and language preference with HR Tracker.
                        </p>
                        <button onClick={onClose} className="mt-4 text-sm font-medium text-slate-600 hover:text-slate-900 border px-4 py-1.5 rounded hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default GoogleAccountSelectModal;
