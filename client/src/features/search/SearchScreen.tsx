import { ArrowLeft, Search, ArrowRightLeft, Clock, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

import { useNavigate } from 'react-router-dom';

export function SearchScreen() {
    const navigate = useNavigate();
    const onBack = () => navigate(-1);
    const onSelectRoute = () => navigate('/tracking');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');

    const recentSearches = [
        { from: 'Gurgaon', to: 'Delhi' },
        { from: 'Ambala', to: 'Chandigarh' },
        { from: 'Rohtak', to: 'Panipat' },
    ];

    const handleSwap = () => {
        const temp = from;
        setFrom(to);
        setTo(temp);
    };

    return (
        <div className="min-h-screen bg-white overflow-y-auto custom-scrollbar">
            {/* Header */}
            <div className="bg-gradient-to-br from-[#2196F3] to-[#1565C0] px-6 pt-12 pb-8 relative overflow-hidden">
                <div className="absolute top-4 right-4 w-24 h-24 border-4 border-white/20 rounded-2xl"
                    style={{ transform: 'rotate(25deg)' }} />

                <div className="relative z-10">
                    <button onClick={onBack} className="mb-6">
                        <ArrowLeft size={24} className="text-white" />
                    </button>

                    <h1 className="text-3xl text-white"
                        style={{
                            fontFamily: "'Permanent Marker', cursive",
                            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
                        }}>
                        Find Your Bus
                    </h1>
                </div>
            </div>

            {/* Search Form */}
            <div className="px-6 -mt-6 relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-2xl p-6 border-2 border-[#E3F2FD]"
                >
                    {/* From Input */}
                    <div className="mb-4">
                        <label className="block text-sm text-[#757575] mb-2">From</label>
                        <div className="relative">
                            <MapPin size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4CAF50]" />
                            <input
                                type="text"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                placeholder="Enter starting point"
                                className="w-full pl-12 pr-4 py-4 bg-[#F8F9FA] rounded-2xl text-[#212121] placeholder:text-[#757575] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                            />
                        </div>
                    </div>

                    {/* Swap Button */}
                    <div className="flex justify-center -my-2 relative z-10">
                        <button
                            onClick={handleSwap}
                            className="w-12 h-12 bg-[#2196F3] rounded-full flex items-center justify-center shadow-lg hover:bg-[#1565C0] transition-colors"
                        >
                            <ArrowRightLeft size={20} className="text-white" />
                        </button>
                    </div>

                    {/* To Input */}
                    <div className="mb-6">
                        <label className="block text-sm text-[#757575] mb-2">To</label>
                        <div className="relative">
                            <MapPin size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#F44336]" />
                            <input
                                type="text"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                placeholder="Enter destination"
                                className="w-full pl-12 pr-4 py-4 bg-[#F8F9FA] rounded-2xl text-[#212121] placeholder:text-[#757575] focus:outline-none focus:ring-2 focus:ring-[#2196F3]"
                            />
                        </div>
                    </div>

                    {/* Search Button */}
                    <button
                        onClick={onSelectRoute}
                        className="w-full bg-[#2196F3] text-white py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg"
                        style={{
                            fontWeight: 600,
                            fontSize: '16px',
                            boxShadow: '0 4px 0px rgba(21, 101, 192, 0.3)'
                        }}
                    >
                        <Search size={20} />
                        Search Buses
                    </button>
                </motion.div>
            </div>

            {/* Recent Searches */}
            <div className="px-6 mt-8">
                <div className="flex items-center gap-3 mb-4">
                    <Clock size={20} className="text-[#2196F3]" />
                    <h2 className="text-lg text-[#212121]" style={{ fontWeight: 700 }}>
                        Recent Searches
                    </h2>
                </div>

                <div className="space-y-3">
                    {recentSearches.map((search, index) => (
                        <motion.button
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * index }}
                            onClick={() => {
                                setFrom(search.from);
                                setTo(search.to);
                            }}
                            className="w-full bg-white rounded-2xl shadow-md p-4 hover:shadow-lg transition-all border border-[#E3F2FD] hover:border-[#2196F3] flex items-center gap-3"
                        >
                            <div className="w-10 h-10 bg-[#E3F2FD] rounded-xl flex items-center justify-center">
                                <Clock size={20} className="text-[#2196F3]" />
                            </div>

                            <div className="flex-1 flex items-center gap-2">
                                <span className="text-base text-[#212121]" style={{ fontWeight: 500 }}>
                                    {search.from}
                                </span>
                                <div className="flex-1 h-0.5 bg-[#E3F2FD]" />
                                <span className="text-base text-[#212121]" style={{ fontWeight: 500 }}>
                                    {search.to}
                                </span>
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Decorative graffiti elements */}
            <div className="fixed bottom-10 right-10 w-16 h-16 bg-[#00BCD4]/20 rounded-full opacity-50 pointer-events-none"
                style={{ transform: 'rotate(-15deg)' }} />
            <div className="fixed bottom-32 left-10 w-12 h-12 border-4 border-[#2196F3]/20 rounded-lg opacity-50 pointer-events-none"
                style={{ transform: 'rotate(25deg)' }} />
        </div>
    );
}
