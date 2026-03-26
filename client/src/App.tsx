import { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthScreen } from './features/auth/AuthScreen';
import HomeScreen from './features/home/HomeScreen';
import 'leaflet/dist/leaflet.css';

// Direct imports to bypass lazy loading issues in dev
import AdminDashboardPage from './pages/AdminDashboard';
import AdminLoginScreen from './features/auth/AdminLoginScreen';
import BookingPage from './pages/BookingPage';
import BusStopPage from './pages/BusStopPage';
import ComplaintsPage from './pages/ComplaintsPage';
import FarePage from './pages/FarePage';
import FAQScreen from './features/help/FAQScreen';
import LiveTrackingScreen from './features/tracking/LiveTrackingScreen';
import RouteDetailsScreen from './features/tracking/RouteDetailsScreen';
import ScheduleTrackerScreen from './features/schedule/ScheduleTrackerScreen';
import SettingsScreen from './features/settings/SettingsScreen';
import TicketViewScreen from './pages/TicketViewScreen';
import SearchScreen from './features/search/SearchScreen';

import { MapStateProvider } from './context/MapStateContext';

function App() {
  return (
    <Router>
      <MapStateProvider>
        <Suspense fallback={<div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-white font-black animate-pulse">HARYANA ROADWAYS...</div>}>
          <Routes>
            <Route path="/login" element={<AuthScreen />} />
            <Route path="/admin-login" element={<AdminLoginScreen />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin-portal" element={<AdminDashboardPage />} />
            <Route path="/report" element={<ComplaintsPage />} />

            {/* Main App Layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/search" element={<SearchScreen />} />
                <Route path="/tracking" element={<LiveTrackingScreen />} />
                <Route path="/route-details" element={<RouteDetailsScreen />} />

                <Route path="/booking" element={<BookingPage />} />
                <Route path="/stops" element={<BusStopPage />} />
                <Route path="/complaints" element={<ComplaintsPage />} />
                <Route path="/fare" element={<FarePage />} />
                <Route path="/ticket" element={<TicketViewScreen />} />
                <Route path="/settings" element={<SettingsScreen />} />
                <Route path="/faq" element={<FAQScreen />} />
                <Route path="/schedule" element={<ScheduleTrackerScreen />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </MapStateProvider>
    </Router>
  );
}

export default App;
