import { useState } from 'react';
import { SplashScreen } from '@/app/components/SplashScreen';
import { HomeScreen } from '@/app/components/HomeScreen';
import { SearchScreen } from '@/app/components/SearchScreen';
import { LiveTrackingScreen } from '@/app/components/LiveTrackingScreen';
import { RouteDetailsScreen } from '@/app/components/RouteDetailsScreen';

type Screen = 'splash' | 'home' | 'search' | 'tracking' | 'route-details';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');

  const handleSplashComplete = () => {
    setCurrentScreen('home');
  };

  const handleNavigate = (screen: string) => {
    if (screen === 'nearby' || screen === 'map') {
      setCurrentScreen('tracking');
    } else if (screen === 'route-details') {
      setCurrentScreen('route-details');
    }
  };

  const handleSearchClick = () => {
    setCurrentScreen('search');
  };

  const handleBack = () => {
    setCurrentScreen('home');
  };

  const handleTrackLive = () => {
    setCurrentScreen('tracking');
  };

  const handleSelectRoute = () => {
    setCurrentScreen('route-details');
  };

  return (
    <div className="relative w-full min-h-screen bg-white">
      {/* Mobile container */}
      <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
        {currentScreen === 'splash' && (
          <SplashScreen onComplete={handleSplashComplete} />
        )}
        
        {currentScreen === 'home' && (
          <HomeScreen onNavigate={handleNavigate} onSearchClick={handleSearchClick} />
        )}
        
        {currentScreen === 'search' && (
          <SearchScreen onBack={handleBack} onSelectRoute={handleSelectRoute} />
        )}
        
        {currentScreen === 'tracking' && (
          <LiveTrackingScreen onBack={handleBack} />
        )}
        
        {currentScreen === 'route-details' && (
          <RouteDetailsScreen onBack={handleBack} onTrackLive={handleTrackLive} />
        )}
      </div>
    </div>
  );
}
