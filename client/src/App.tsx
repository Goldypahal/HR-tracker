import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { HomeScreen } from './features/home/HomeScreen';
import { SearchScreen } from './features/search/SearchScreen';
import { LiveTrackingScreen } from './features/tracking/LiveTrackingScreen';
import { RouteDetailsScreen } from './features/tracking/RouteDetailsScreen';
import BookingPage from './pages/BookingPage';
import BusStopPage from './pages/BusStopPage';
import ComplaintsPage from './pages/ComplaintsPage';
import FarePage from './pages/FarePage';
import AdminDashboardPage from './pages/AdminDashboard';
import { AuthScreen } from './features/auth/AuthScreen';
import { AdminLoginScreen } from './features/auth/AdminLoginScreen';
import SettingsScreen from './features/settings/SettingsScreen';
import FAQScreen from './features/help/FAQScreen';
import ScheduleTrackerScreen from './features/schedule/ScheduleTrackerScreen';
import 'leaflet/dist/leaflet.css';

import { MapStateProvider } from './context/MapStateContext';

function App() {
  return (
    <AuthProvider>
      <MapStateProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<AuthScreen />} />
            <Route path="/admin-login" element={<AdminLoginScreen />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Main App Layout */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/search" element={<SearchScreen />} />
              <Route path="/tracking" element={<LiveTrackingScreen />} />
              <Route path="/route-details" element={<RouteDetailsScreen />} />

              <Route path="/booking" element={<BookingPage />} />
              <Route path="/stops" element={<BusStopPage />} />
              <Route path="/complaints" element={<ComplaintsPage />} />
              <Route path="/fare" element={<FarePage />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/faq" element={<FAQScreen />} />
              <Route path="/schedule" element={<ScheduleTrackerScreen />} />
            </Route>
          </Routes>
        </Router>
      </MapStateProvider>
    </AuthProvider>
  );
}

export default App;
