import { ArrowLeft, Bus, Clock, MapPin, DollarSign, Wifi, Wind, Star, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function RouteDetailsScreen() {
    const navigate = useNavigate();
    const onBack = () => navigate(-1);
    const onTrackLive = () => navigate('/tracking');
    const stops = [
        { name: 'Cyber City', time: '06:00 AM' },
        { name: 'IFFCO Chowk', time: '06:15 AM' },
        { name: 'MG Road', time: '06:25 AM' },
        { name: 'Rajiv Chowk', time: '06:40 AM' },
        { name: 'Kashmere Gate', time: '07:00 AM' },
        { name: 'ISBT Delhi', time: '07:15 AM' },
    ];

    return (
        <div className="min-h-screen bg-white pb-8 overflow-y-auto custom-scrollbar">
            {/* Header */}
            <div className="bg-gradient-to-br from-[#2196F3] to-[#1565C0] px-6 pt-12 pb-20 relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-10 right-10 w-32 h-32 border-4 border-white/20 rounded-full"
                    style={{ transform: 'rotate(-15deg)' }} />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-2xl"
                    style={{ transform: 'translate(-30%, 30%) rotate(25deg)' }} />

                <div className="relative z-10">
                    <button onClick={onBack} className="mb-8">
                        <ArrowLeft size={24} className="text-white" />
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl"
                            style={{
                                transform: 'rotate(-5deg)',
                                boxShadow: '6px 6px 0px rgba(255,255,255,0.2)'
                            }}>
                            <span className="text-4xl text-[#2196F3]"
                                style={{ fontFamily: "'Bangers', cursive" }}>
                                401
                            </span>
                        </div>
                        <div>
                            <h1 className="text-3xl text-white mb-1"
                                style={{
                                    fontFamily: "'Permanent Marker', cursive",
                                    textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
                                }}>
                                Route 401
                            </h1>
                            <div className="flex items-center gap-2 text-white/90">
                                <span>Gurgaon</span>
                                <div className="w-6 h-0.5 bg-white/70" />
                                <span>Delhi</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Card */}
            <div className="px-6 -mt-16 relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-2xl p-6 border-2 border-[#E3F2FD]"
                >
                    {/* Journey Info */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-[#E3F2FD] rounded-2xl p-4">
                            <Clock size={20} className="text-[#2196F3] mb-2" />
                            <p className="text-sm text-[#757575] mb-1">Duration</p>
                            <p className="text-xl text-[#212121]" style={{ fontWeight: 700 }}>1h 15m</p>
                        </div>
                        <div className="bg-[#E3F2FD] rounded-2xl p-4">
                            <Navigation size={20} className="text-[#2196F3] mb-2" />
                            <p className="text-sm text-[#757575] mb-1">Distance</p>
                            <p className="text-xl text-[#212121]" style={{ fontWeight: 700 }}>28 km</p>
                        </div>
                    </div>

                    {/* Amenities */}
                    <div className="mb-6">
                        <h3 className="text-base text-[#212121] mb-3" style={{ fontWeight: 700 }}>
                            Amenities
                        </h3>
                        <div className="flex gap-3">
                            <div className="flex items-center gap-2 px-4 py-2 bg-[#E3F2FD] rounded-xl">
                                <Wind size={18} className="text-[#2196F3]" />
                                <span className="text-sm text-[#212121]">AC</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-[#E3F2FD] rounded-xl">
                                <Wifi size={18} className="text-[#2196F3]" />
                                <span className="text-sm text-[#212121]">WiFi</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-[#E3F2FD] rounded-xl">
                                <Star size={18} className="text-[#FF9800]" fill="#FF9800" />
                                <span className="text-sm text-[#212121]">4.5</span>
                            </div>
                        </div>
                    </div>

                    {/* Fare */}
                    <div className="bg-gradient-to-br from-[#4CAF50] to-[#45a049] rounded-2xl p-4 mb-6 relative overflow-hidden">
                        <div className="absolute top-2 right-2 w-16 h-16 bg-white/20 rounded-full" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-white/90 mb-1">Fare per person</p>
                                <div className="flex items-center gap-2">
                                    <DollarSign size={20} className="text-white" />
                                    <span className="text-3xl text-white" style={{ fontFamily: "'Bangers', cursive" }}>
                                        â‚¹85
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-white/90">Available Seats</p>
                                <p className="text-2xl text-white" style={{ fontWeight: 700 }}>12</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stops Section */}
                <div className="mt-6">
                    <h3 className="text-lg text-[#212121] mb-4 flex items-center gap-3"
                        style={{ fontWeight: 700 }}>
                        <Bus size={24} className="text-[#2196F3]" />
                        Bus Stops
                    </h3>

                    <div className="bg-white rounded-3xl shadow-lg p-6 border-2 border-[#E3F2FD]">
                        <div className="space-y-4 relative">
                            {/* Connecting line */}
                            <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-[#2196F3]/30" />

                            {stops.map((stop, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 * index }}
                                    className="flex items-start gap-4 relative"
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 shadow-md ${index === 0 ? 'bg-[#4CAF50]' :
                                        index === stops.length - 1 ? 'bg-[#F44336]' : 'bg-[#2196F3]'
                                        }`}>
                                        <MapPin size={18} className="text-white" />
                                    </div>

                                    <div className="flex-1 pt-2">
                                        <p className="text-base text-[#212121] mb-1" style={{ fontWeight: 600 }}>
                                            {stop.name}
                                        </p>
                                        <p className="text-sm text-[#757575]">{stop.time}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Operating Hours */}
                <div className="mt-6 bg-[#E3F2FD] rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                        <Clock size={20} className="text-[#2196F3]" />
                        <div>
                            <p className="text-sm text-[#757575]">Operating Hours</p>
                            <p className="text-base text-[#212121]" style={{ fontWeight: 600 }}>
                                06:00 AM - 11:00 PM (Every 30 mins)
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex gap-3">
                    <button
                        onClick={onTrackLive}
                        className="flex-1 bg-[#2196F3] text-white py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg"
                        style={{
                            fontWeight: 600,
                            fontSize: '16px',
                            boxShadow: '0 4px 0px rgba(21, 101, 192, 0.3)'
                        }}
                    >
                        <Navigation size={20} />
                        Track Live
                    </button>
                    <button
                        className="px-6 bg-white text-[#2196F3] py-4 rounded-2xl border-2 border-[#2196F3] flex items-center justify-center shadow-md"
                        style={{ fontWeight: 600 }}
                    >
                        <Star size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}
