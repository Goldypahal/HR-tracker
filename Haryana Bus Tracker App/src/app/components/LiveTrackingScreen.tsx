import { ArrowLeft, MapPin, Navigation, Bus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';

interface LiveTrackingScreenProps {
  onBack: () => void;
}

export function LiveTrackingScreen({ onBack }: LiveTrackingScreenProps) {
  const [busPosition, setBusPosition] = useState(30);

  useEffect(() => {
    const interval = setInterval(() => {
      setBusPosition((prev) => (prev >= 90 ? 30 : prev + 1));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const stops = [
    { name: 'Cyber City', time: 'Departed', status: 'completed' },
    { name: 'IFFCO Chowk', time: 'Departed', status: 'completed' },
    { name: 'MG Road', time: 'Current', status: 'current' },
    { name: 'Rajiv Chowk', time: '5 min', status: 'upcoming' },
    { name: 'Kashmere Gate', time: '12 min', status: 'upcoming' },
    { name: 'ISBT Delhi', time: '18 min', status: 'upcoming' },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Map Area */}
      <div className="relative h-[60vh] bg-gradient-to-br from-[#E3F2FD] to-[#FFFFFF]">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/30 to-transparent p-6 pt-8">
          <button 
            onClick={onBack}
            className="p-2 bg-white rounded-full shadow-lg"
          >
            <ArrowLeft size={24} className="text-[#2196F3]" />
          </button>
        </div>

        {/* Simulated Map with route */}
        <div className="absolute inset-0 p-8 flex items-center justify-center">
          {/* Route line */}
          <div className="relative w-full max-w-md">
            <div className="h-2 bg-[#2196F3]/30 rounded-full relative overflow-hidden">
              <motion.div
                className="h-full bg-[#2196F3] rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${busPosition}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Start point */}
            <div className="absolute left-0 -top-3">
              <div className="w-8 h-8 bg-[#4CAF50] rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                <MapPin size={16} className="text-white" />
              </div>
            </div>

            {/* End point */}
            <div className="absolute right-0 -top-3">
              <div className="w-8 h-8 bg-[#F44336] rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                <MapPin size={16} className="text-white" />
              </div>
            </div>

            {/* Moving bus */}
            <motion.div
              className="absolute -top-8"
              style={{ left: `${busPosition}%` }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="relative -translate-x-1/2">
                <div className="w-12 h-12 bg-[#2196F3] rounded-2xl flex items-center justify-center shadow-xl"
                     style={{ 
                       transform: 'rotate(-5deg)',
                       boxShadow: '4px 4px 0px rgba(21, 101, 192, 0.3)'
                     }}>
                  <Bus size={24} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00BCD4] rounded-full animate-pulse" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Location labels */}
        <div className="absolute bottom-8 left-8 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
          <p className="text-xs text-[#757575] mb-1">From</p>
          <p className="text-sm text-[#212121]" style={{ fontWeight: 600 }}>Cyber City, Gurgaon</p>
        </div>
        <div className="absolute bottom-8 right-8 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
          <p className="text-xs text-[#757575] mb-1">To</p>
          <p className="text-sm text-[#212121]" style={{ fontWeight: 600 }}>ISBT, Delhi</p>
        </div>
      </div>

      {/* Bottom Sheet Info */}
      <div className="flex-1 bg-white rounded-t-3xl -mt-6 shadow-2xl relative z-20 p-6">
        {/* Handle */}
        <div className="w-12 h-1.5 bg-[#E3F2FD] rounded-full mx-auto mb-6" />

        {/* Bus Info Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 bg-[#2196F3] rounded-2xl flex items-center justify-center"
                 style={{ 
                   transform: 'rotate(-3deg)',
                   boxShadow: '4px 4px 0px rgba(21, 101, 192, 0.2)'
                 }}>
              <span className="text-3xl text-white"
                    style={{ fontFamily: "'Bangers', cursive" }}>
                401
              </span>
            </div>
            <div className="flex-1">
              <h3 className="text-xl text-[#212121] mb-1" style={{ fontWeight: 700 }}>
                Express Bus 401
              </h3>
              <p className="text-sm text-[#757575]">AC Volvo • 45 Seats</p>
            </div>
          </div>

          {/* ETA */}
          <div className="bg-[#E3F2FD] rounded-2xl p-4 border-2 border-[#2196F3]/30">
            <p className="text-sm text-[#757575] mb-1">Estimated Arrival</p>
            <p className="text-3xl text-[#2196F3]" style={{ fontWeight: 700 }}>
              18 minutes
            </p>
          </div>
        </div>

        {/* Stops List */}
        <div className="mb-6">
          <h4 className="text-base text-[#212121] mb-4" style={{ fontWeight: 700 }}>
            Next Stops
          </h4>
          
          <div className="space-y-3 relative">
            {/* Connecting line */}
            <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-[#E3F2FD]" />
            
            {stops.map((stop, index) => (
              <div key={index} className="flex items-start gap-3 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                  stop.status === 'completed' ? 'bg-[#4CAF50]' :
                  stop.status === 'current' ? 'bg-[#2196F3]' : 'bg-white border-2 border-[#E3F2FD]'
                }`}>
                  {stop.status === 'completed' && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                  {stop.status === 'current' && (
                    <motion.div 
                      className="w-3 h-3 bg-white rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  {stop.status === 'upcoming' && (
                    <div className="w-2 h-2 bg-[#E3F2FD] rounded-full" />
                  )}
                </div>
                
                <div className="flex-1 pt-2">
                  <p className={`text-base mb-1 ${
                    stop.status === 'current' ? 'text-[#2196F3]' : 'text-[#212121]'
                  }`} style={{ fontWeight: stop.status === 'current' ? 600 : 400 }}>
                    {stop.name}
                  </p>
                  <p className={`text-sm ${
                    stop.status === 'completed' ? 'text-[#4CAF50]' :
                    stop.status === 'current' ? 'text-[#2196F3]' : 'text-[#757575]'
                  }`}>
                    {stop.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button className="flex-1 bg-[#2196F3] text-white py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg"
                  style={{ 
                    fontWeight: 600,
                    boxShadow: '0 4px 0px rgba(21, 101, 192, 0.3)'
                  }}>
            <Navigation size={20} />
            Get Directions
          </button>
          <button className="px-6 bg-white text-[#2196F3] py-4 rounded-2xl border-2 border-[#2196F3] flex items-center justify-center"
                  style={{ fontWeight: 600 }}>
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
