import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminProtectedRoute } from './components/AdminProtectedRoute';
import { AuthScreen } from './features/auth/AuthScreen';
import HomeScreen from './features/home/HomeScreen';
import 'leaflet/dist/leaflet.css';

// Code-split pages for sub-250KB initial bundle
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboard'));
const AdminLoginScreen = lazy(() => import('./features/auth/AdminLoginScreen'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const BusStopPage = lazy(() => import('./pages/BusStopPage'));
const ComplaintsPage = lazy(() => import('./pages/ComplaintsPage'));
const FarePage = lazy(() => import('./pages/FarePage'));
const FAQScreen = lazy(() => import('./features/help/FAQScreen'));
const LiveTrackingScreen = lazy(() => import('./features/tracking/LiveTrackingScreen'));
const RouteDetailsScreen = lazy(() => import('./features/tracking/RouteDetailsScreen'));
const ScheduleTrackerScreen = lazy(() => import('./features/schedule/ScheduleTrackerScreen'));
const SettingsScreen = lazy(() => import('./features/settings/SettingsScreen'));
const TicketViewScreen = lazy(() => import('./pages/TicketViewScreen'));
const SearchScreen = lazy(() => import('./features/search/SearchScreen'));

import { MapStateProvider } from './context/MapStateContext';

function PageLoader() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-white font-black">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
      <span className="tracking-widest text-xs uppercase animate-pulse">HARYANA ROADWAYS</span>
    </div>
  );
}

function App() {
  return (
    <Router>
      <MapStateProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<AuthScreen />} />
            <Route path="/admin-login" element={<AdminLoginScreen />} />

            {/* Protected Admin & Depot Staff Portal */}
            <Route element={<AdminProtectedRoute />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin-portal" element={<AdminDashboardPage />} />
            </Route>

            {/* Main Authenticated Passenger & Public Layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/search" element={<SearchScreen />} />
                <Route path="/tracking" element={<LiveTrackingScreen />} />
                <Route path="/route-details" element={<RouteDetailsScreen />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/stops" element={<BusStopPage />} />
                <Route path="/complaints" element={<ComplaintsPage />} />
                <Route path="/report" element={<ComplaintsPage />} />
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
