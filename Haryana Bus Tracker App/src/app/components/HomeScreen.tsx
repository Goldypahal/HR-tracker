import { Search, Mic, MapPin, Bell, BookmarkIcon, Map as MapIcon, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
  onSearchClick: () => void;
}

export function HomeScreen({ onNavigate, onSearchClick }: HomeScreenProps) {
  const quickAccessItems = [
    { id: 'routes', label: 'My Routes', icon: Clock, color: '#2196F3' },
    { id: 'nearby', label: 'Nearby Stops', icon: MapPin, color: '#FFFFFF' },
    { id: 'saved', label: 'Saved Routes', icon: BookmarkIcon, color: '#2196F3' },
    { id: 'map', label: 'Live Map', icon: MapIcon, color: '#FFFFFF' },
  ];

  const popularRoutes = [
    { 
      number: '401', 
      from: 'Gurgaon', 
      to: 'Delhi', 
      eta: '15 min',
      distance: '28 km',
      seats: 12
    },
    { 
      number: '22A', 
      from: 'Ambala', 
      to: 'Chandigarh', 
      eta: '25 min',
      distance: '45 km',
      seats: 8
    },
    { 
      number: '105', 
      from: 'Rohtak', 
      to: 'Panipat', 
      eta: '10 min',
      distance: '62 km',
      seats: 15
    },
    { 
      number: '88B', 
      from: 'Faridabad', 
      to: 'Palwal', 
      eta: '20 min',
      distance: '35 km',
      seats: 6
    },
  ];

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header with gradient and graffiti style */}
      <div className="bg-gradient-to-br from-[#2196F3] to-[#1565C0] px-6 pt-12 pb-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-4 right-4 w-20 h-20 border-4 border-white/20 rounded-full" 
             style={{ transform: 'rotate(15deg)' }} />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full" 
             style={{ transform: 'translate(-50%, 50%)' }} />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl text-white"
              style={{ 
                fontFamily: "'Permanent Marker', cursive",
                textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
              }}
            >
              Hello, Traveler!
            </motion.h1>
            <button className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
              <Bell size={24} className="text-white" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 text-white/90">
            <MapPin size={16} />
            <span className="text-sm">Gurgaon, Haryana</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 -mt-6 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button 
            onClick={onSearchClick}
            className="w-full bg-white rounded-2xl shadow-lg p-4 flex items-center gap-3 border-2 border-transparent hover:border-[#2196F3] transition-all"
          >
            <Search size={24} className="text-[#2196F3]" />
            <span className="flex-1 text-left text-[#757575]">Where are you going?</span>
            <Mic size={20} className="text-[#00BCD4]" />
          </button>
          
          {/* Graffiti doodle decoration */}
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#00BCD4] rounded-full opacity-60" 
               style={{ transform: 'rotate(-15deg)' }} />
        </motion.div>
      </div>

      {/* Quick Access Cards */}
      <div className="px-6 mt-8">
        <h2 className="text-lg mb-4 text-[#212121]" 
            style={{ fontFamily: "'Roboto', sans-serif", fontWeight: 700 }}>
          Quick Access
        </h2>
        
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {quickAccessItems.map((item, index) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              onClick={() => onNavigate(item.id)}
              className="flex-shrink-0 w-32 p-4 rounded-2xl shadow-md hover:shadow-lg transition-all"
              style={{ 
                backgroundColor: item.color,
                border: item.color === '#FFFFFF' ? '2px solid #E3F2FD' : 'none'
              }}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 ${
                item.color === '#2196F3' ? 'bg-white' : 'bg-[#E3F2FD]'
              }`}>
                <item.icon size={24} className="text-[#2196F3]" strokeWidth={2.5} />
              </div>
              <p className={`text-sm ${
                item.color === '#2196F3' ? 'text-white' : 'text-[#212121]'
              }`} style={{ fontWeight: 500 }}>
                {item.label}
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Popular Routes */}
      <div className="px-6 mt-8">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-lg text-[#212121]" 
              style={{ fontFamily: "'Roboto', sans-serif", fontWeight: 700 }}>
            Popular Routes
          </h2>
          {/* Graffiti brush stroke decoration */}
          <div className="flex-1 h-1 bg-gradient-to-r from-[#2196F3] to-transparent rounded-full" />
        </div>
        
        <div className="space-y-3">
          {popularRoutes.map((route, index) => (
            <motion.button
              key={route.number}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              onClick={() => onNavigate('route-details')}
              className="w-full bg-white rounded-2xl shadow-md p-4 hover:shadow-lg transition-all border border-[#E3F2FD] hover:border-[#2196F3]"
            >
              <div className="flex items-center gap-4">
                {/* Route number badge - graffiti style */}
                <div className="relative">
                  <div className="w-16 h-16 bg-[#2196F3] rounded-2xl flex items-center justify-center"
                       style={{ 
                         transform: 'rotate(-5deg)',
                         boxShadow: '4px 4px 0px rgba(21, 101, 192, 0.3)'
                       }}>
                    <span className="text-2xl text-white"
                          style={{ fontFamily: "'Bangers', cursive" }}>
                      {route.number}
                    </span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00BCD4] rounded-full" />
                </div>
                
                {/* Route details */}
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base text-[#212121]" style={{ fontWeight: 500 }}>
                      {route.from}
                    </span>
                    <div className="flex-1 h-0.5 bg-[#2196F3] relative">
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-8 border-l-[#2196F3] border-y-4 border-y-transparent" />
                    </div>
                    <span className="text-base text-[#212121]" style={{ fontWeight: 500 }}>
                      {route.to}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-[#757575]">
                    <span className="text-[#2196F3]" style={{ fontWeight: 600 }}>
                      {route.eta}
                    </span>
                    <span>•</span>
                    <span>{route.distance}</span>
                    <span>•</span>
                    <span className="text-[#4CAF50]">{route.seats} seats</span>
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E3F2FD] px-6 py-3 safe-area-bottom">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {[
            { icon: MapIcon, label: 'Home', active: true },
            { icon: Search, label: 'Routes', active: false },
            { icon: MapIcon, label: 'Map', active: false },
            { icon: Clock, label: 'Tickets', active: false },
            { icon: MapPin, label: 'Profile', active: false },
          ].map((item, index) => (
            <button
              key={index}
              className="flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-all"
              style={{
                backgroundColor: item.active ? '#2196F3' : 'transparent'
              }}
            >
              <item.icon 
                size={24} 
                className={item.active ? 'text-white' : 'text-[#757575]'}
                strokeWidth={item.active ? 2.5 : 2}
              />
              <span className={`text-xs ${item.active ? 'text-white' : 'text-[#757575]'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
