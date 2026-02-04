import { motion } from 'motion/react';
import { Bus } from 'lucide-react';
import { useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
      {/* Graffiti Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 border-4 border-[#2196F3] rounded-full" 
             style={{ transform: 'rotate(-15deg)' }} />
        <div className="absolute top-20 right-20 w-24 h-24 bg-[#00BCD4] rounded-lg" 
             style={{ transform: 'rotate(25deg)' }} />
        <div className="absolute bottom-20 left-20 w-40 h-40 border-8 border-[#1565C0]" 
             style={{ transform: 'rotate(45deg)' }} />
        <div className="absolute bottom-10 right-10 w-28 h-28 bg-[#2196F3] rounded-full" />
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, type: 'spring', bounce: 0.5 }}
        className="relative z-10"
      >
        <div className="relative">
          {/* Graffiti-style bus icon container */}
          <div className="bg-[#2196F3] p-8 rounded-3xl shadow-2xl relative"
               style={{ 
                 transform: 'rotate(-5deg)',
                 boxShadow: '8px 8px 0px rgba(21, 101, 192, 0.3)'
               }}>
            <Bus size={80} className="text-white" strokeWidth={2.5} />
            
            {/* Decorative elements */}
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#00BCD4] rounded-full" />
            <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-[#00BCD4] rounded-full" />
          </div>
        </div>
      </motion.div>

      {/* App Name */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mt-8 text-center relative z-10"
      >
        <h1 className="text-5xl mb-2"
            style={{ 
              fontFamily: "'Bangers', cursive",
              color: '#2196F3',
              textShadow: '3px 3px 0px rgba(21, 101, 192, 0.2)',
              letterSpacing: '2px',
              transform: 'rotate(-2deg)'
            }}>
          HARYANA
        </h1>
        <p className="text-xl text-[#757575]" 
           style={{ fontFamily: "'Roboto', sans-serif" }}>
          Bus Tracker
        </p>
      </motion.div>

      {/* Tagline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="mt-6 relative z-10"
      >
        <p className="text-2xl"
           style={{ 
             fontFamily: "'Permanent Marker', cursive",
             color: '#00BCD4',
             transform: 'rotate(2deg)'
           }}>
          Track Your Ride
        </p>
      </motion.div>

      {/* Loading bar */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: '200px' }}
        transition={{ delay: 1, duration: 1.5, ease: 'easeInOut' }}
        className="mt-12 h-1.5 bg-[#2196F3] rounded-full relative z-10"
      />

      {/* Decorative graffiti elements */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute top-1/4 right-10 w-16 h-16 border-4 border-[#00BCD4] rounded-lg opacity-20"
      />
      
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-1/4 left-10 w-12 h-12 bg-[#2196F3] rounded-full opacity-20"
      />
    </div>
  );
}
