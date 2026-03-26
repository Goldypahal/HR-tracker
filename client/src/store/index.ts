// src/store/index.ts
import { configureStore, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { User, Bus, BusLocation } from '../types';

// ── Auth Slice ────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null as User | null,
    accessToken: localStorage.getItem('accessToken'),
    isLoading: false,
    isAuthenticated: !!localStorage.getItem('accessToken'),
  },
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: User; accessToken: string; refreshToken: string }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
    },
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) state.user = { ...state.user, ...action.payload };
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      localStorage.clear();
    },
  },
});

// ── Bus Slice ─────────────────────────────────────────────────────────────────
const busSlice = createSlice({
  name: 'buses',
  initialState: {
    items: [] as Bus[],
    locations: {} as Record<string, BusLocation>,
    isLoading: false,
  },
  reducers: {
    setBuses(state, action: PayloadAction<Bus[]>) {
      state.items = action.payload;
      // Populate locations map from bus data
      action.payload.forEach((bus) => {
        if (bus.currentLocation) {
          state.locations[bus.id] = bus.currentLocation;
        }
      });
    },
    updateLocation(state, action: PayloadAction<{ busId: string } & BusLocation>) {
      const { busId, ...loc } = action.payload;
      state.locations[busId] = loc;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
  },
});

// ── Theme Slice ───────────────────────────────────────────────────────────────
const themeSlice = createSlice({
  name: 'theme',
  initialState: { isDark: localStorage.getItem('theme') === 'dark' },
  reducers: {
    toggleTheme(state) {
      state.isDark = !state.isDark;
      localStorage.setItem('theme', state.isDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', state.isDark);
    },
  },
});

// ── Language Slice ────────────────────────────────────────────────────────────
const translations = {
  en: {
    // Nav
    home: 'Home', search: 'Search Routes', map: 'Live Map',
    schedule: 'Timetable', complaints: 'Complaints',
    faq: 'F & Q', notifications: 'Announcements',
    profile: 'Profile', admin: 'Admin', logout: 'Logout',
    // Home
    hello: 'Hello', whereToday: 'Where are you going today?',
    myRoutes: 'My Routes', searchNew: 'Search new',
    announcements: 'Announcements', viewAll: 'View all',
    // Search
    from: 'From', to: 'To', searchBuses: 'Search Buses',
    searching: 'Searching...', busesFound: 'buses found',
    noRouteFound: 'No buses found', nearestRoute: 'No direct route found. Showing nearest available routes.',
    acOnly: 'AC Buses Only', seats: 'seats', onTime: 'On Time',
    // Map
    liveBusMap: 'Live Bus Map', active: 'active',
    // Schedule
    scheduledBus: 'Scheduled Bus Tracker', viewTimetable: 'View Timetable',
    departureTimes: 'Departure times', via: 'Via', daily: 'Daily',
    // Complaints
    newComplaint: 'New Complaint', noComplaints: 'No complaints registered',
    complaintTitle: 'Complaint Title', busNumber: 'Bus Number (optional)',
    description: 'Description', submit: 'Submit Complaint',
    pending: 'Pending', underReview: 'Under Review', resolved: 'Resolved',
    // Profile
    editProfile: 'Edit', saveProfile: 'Save', changePassword: 'Change Password',
    bookingHistory: 'Booking History', deleteAccount: 'Delete Account',
    completed: 'Completed', upcoming: 'Upcoming',
    // Login
    signIn: 'Sign In', passenger: 'Passenger', adminLabel: 'Admin',
    mobileNumber: 'Mobile Number', employeeId: 'Employee ID',
    sendOtp: 'Send OTP', verifyOtp: 'Verify & Sign In',
    origin: 'Origin', destination: 'Destination', recent: 'Recent',
    continueGoogle: 'Continue with Google', enterOtp: 'Enter OTP',
    otpSent: 'OTP sent to',
    // Common
    cancel: 'Cancel', save: 'Save', delete: 'Delete', edit: 'Edit',
    add: 'Add', close: 'Close', loading: 'Loading...', error: 'Error',
    darkMode: 'Dark Mode', lightMode: 'Light Mode', settings: 'Settings & Profile',
    // Extra Legacy Compatibility
    nav_home: 'Home', nav_search: 'Search', nav_tracking: 'Tracking', nav_schedule: 'Schedules',
    home_title: 'Explore HR', home_subtitle: 'Where are you heading today?',
    services: 'Services', quick_routes: 'Routes', quick_nearby: 'Nearby',
    quick_schedule: 'Schedule', quick_tracking: 'Tracking', recent_trips: 'Recent Trips',
    clear: 'Clear', live_tracks: 'Live Tracks', view_map: 'View Map',
    smart_ticketing: 'Smart Ticketing', promo_desc: 'Book your first ticket and get cashback.', get_started: 'GET STARTED',
    language: 'Language', book_tickets: 'Book Tickets', find_buses: 'Find Buses',
    // Fare & Tracking missing keys
    fare: 'Fare', calculate_fare: 'Calculate Fare',
    live: 'Live', scheduled: 'Scheduled', departure: 'Departure',
    registry: 'Registry', youAreHere: 'You are here',
    check_fare: 'Check Fare', bus_stops: 'Bus Stops',
  },
  hi: {
    home: 'होम', search: 'रूट खोजें', map: 'लाइव मैप',
    schedule: 'समय सारणी', complaints: 'शिकायतें',
    faq: 'प्र & उ', notifications: 'सूचनाएं',
    profile: 'प्रोफ़ाइल', admin: 'व्यवस्थापक', logout: 'लॉग आउट',
    hello: 'नमस्ते', whereToday: 'आज कहाँ जाना है?',
    myRoutes: 'मेरे रूट', searchNew: 'नया खोजें',
    announcements: 'घोषणाएं', viewAll: 'सभी देखें',
    from: 'से', to: 'तक', searchBuses: 'बस खोजें',
    searching: 'खोज रहे हैं...', busesFound: 'बसें मिलीं',
    noRouteFound: 'कोई बस नहीं मिली', nearestRoute: 'सीधा रूट नहीं मिला। निकटतम उपलब्ध रूट दिखाए जा रहे हैं।',
    acOnly: 'केवल AC बसें', seats: 'सीटें', onTime: 'समय पर',
    liveBusMap: 'लाइव बस मैप', active: 'सक्रिय',
    scheduledBus: 'बस समय सारणी', viewTimetable: 'समय सारणी देखें',
    departureTimes: 'प्रस्थान समय', via: 'रास्ते में', daily: 'प्रतिदिन',
    newComplaint: 'नई शिकायत', noComplaints: 'कोई शिकायत नहीं',
    complaintTitle: 'शिकायत का शीर्षक', busNumber: 'बस नंबर (वैकल्पिक)',
    description: 'विवरण', submit: 'शिकायत दर्ज करें',
    pending: 'लंबित', underReview: 'समीक्षाधीन', resolved: 'हल हुई',
    editProfile: 'संपादित करें', saveProfile: 'सहेजें',
    changePassword: 'पासवर्ड बदलें', bookingHistory: 'बुकिंग इतिहास',
    deleteAccount: 'खाता हटाएं', completed: 'पूर्ण', upcoming: 'आगामी',
    signIn: 'साइन इन', passenger: 'यात्री', adminLabel: 'व्यवस्थापक',
    mobileNumber: 'मोबाइल नंबर', employeeId: 'कर्मचारी आईडी',
    sendOtp: 'OTP भेजें', verifyOtp: 'सत्यापित करें',
    continueGoogle: 'Google से जारी रखें', enterOtp: 'OTP दर्ज करें',
    otpSent: 'OTP भेजा गया',
    cancel: 'रद्द', save: 'सहेजें', delete: 'हटाएं', edit: 'संपादित करें',
    add: 'जोड़ें', close: 'बंद करें', loading: 'लोड हो रहा है...', error: 'त्रुटि',
    darkMode: 'डार्क मोड', lightMode: 'लाइट मोड', settings: 'सेटिंग्स और प्रोफ़ाइल',
    // Extra Legacy Compatibility
    nav_home: 'होम', nav_search: 'खोजें', nav_tracking: 'ट्रैकिंग', nav_schedule: 'समय-सारणी',
    home_title: 'HR एक्सप्लोर करें', home_subtitle: 'आज आप कहाँ जा रहे हैं?',
    services: 'सेवाएं', quick_routes: 'रूट्स', quick_nearby: 'आस-पास',
    quick_schedule: 'समय-सारणी', quick_tracking: 'ट्रैकिंग', recent_trips: 'हाल की यात्राएं',
    clear: 'साफ़ करें', live_tracks: 'लाइव ट्रैक्स', view_map: 'मैप देखें',
    smart_ticketing: 'स्मार्ट टिकटिंग', promo_desc: 'HR ऐप से टिकट बुक करें और कैशबैक पाएं।', get_started: 'शुरू करें',
    language: 'भाषा', book_tickets: 'टिकट बुक करें', find_buses: 'बसें खोजें',
    fare: 'किराया', calculate_fare: 'किराया जांचें',
    live: 'लाइव', scheduled: 'समय सारणी', departure: 'प्रस्थान',
    registry: 'पंजीकरण', youAreHere: 'आप यहाँ हैं',
    check_fare: 'किराया चेक करें', bus_stops: 'बस स्टॉप',
    origin: 'प्रारूप', destination: 'गंतव्य', recent: 'हाल की',
  },
  pa: {
    home: 'ਹੋਮ', search: 'ਰੂਟ ਖੋਜੋ', map: 'ਲਾਈਵ ਨਕਸ਼ਾ',
    schedule: 'ਸਮਾਂ ਸਾਰਣੀ', complaints: 'ਸ਼ਿਕਾਇਤਾਂ',
    faq: 'ਸ & ਜ', notifications: 'ਸੂਚਨਾਵਾਂ',
    profile: 'ਪ੍ਰੋਫਾਈਲ', admin: 'ਪ੍ਰਬੰਧਕ', logout: 'ਲੌਗ ਆਉਟ',
    hello: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', whereToday: 'ਅੱਜ ਕਿੱਥੇ ਜਾਣਾ ਹੈ?',
    myRoutes: 'ਮੇਰੇ ਰੂਟ', searchNew: 'ਨਵਾਂ ਖੋਜੋ',
    announcements: 'ਐਲਾਨ', viewAll: 'ਸਭ ਦੇਖੋ',
    from: 'ਤੋਂ', to: 'ਤੱਕ', searchBuses: 'ਬੱਸ ਖੋਜੋ',
    searching: 'ਖੋਜਿਆ ਜਾ ਰਿਹਾ ਹੈ...', busesFound: 'ਬੱਸਾਂ ਮਿਲੀਆਂ',
    noRouteFound: 'ਕੋਈ ਬੱਸ ਨਹੀਂ ਮਿਲੀ', nearestRoute: 'ਸਿੱਧਾ ਰੂਟ ਨਹੀਂ ਮਿਲਿਆ। ਨੇੜੇ ਦੇ ਰੂਟ ਦਿਖਾਏ ਜਾ ਰਹੇ ਹਨ।',
    acOnly: 'ਸਿਰਫ਼ AC ਬੱਸਾਂ', seats: 'ਸੀਟਾਂ', onTime: 'ਸਮੇਂ ਸਿਰ',
    liveBusMap: 'ਲਾਈਵ ਬੱਸ ਨਕਸ਼ਾ', active: 'ਸਰਗਰਮ',
    scheduledBus: 'ਬੱਸ ਸਮਾਂ ਸਾਰਣੀ', viewTimetable: 'ਸਮਾਂ ਸਾਰਣੀ ਦੇਖੋ',
    departureTimes: 'ਰਵਾਨਗੀ ਦਾ ਸਮਾਂ', via: 'ਰਾਹੀਂ', daily: 'ਰੋਜ਼ਾਨਾ',
    newComplaint: 'ਨਵੀਂ ਸ਼ਿਕਾਇਤ', noComplaints: 'ਕੋਈ ਸ਼ਿਕਾਇਤ ਨਹੀਂ',
    complaintTitle: 'ਸ਼ਿਕਾਇਤ ਦਾ ਸਿਰਲੇਖ', busNumber: 'ਬੱਸ ਨੰਬਰ (ਵਿਕਲਪਿਕ)',
    description: 'ਵੇਰਵਾ', submit: 'ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ',
    pending: 'ਲੰਬਿਤ', underReview: 'ਸਮੀਖਿਆ ਅਧੀਨ', resolved: 'ਹੱਲ ਹੋਈ',
    editProfile: 'ਸੰਪਾਦਿਤ ਕਰੋ', saveProfile: 'ਸੁਰੱਖਿਅਤ ਕਰੋ',
    changePassword: 'ਪਾਸਵਰਡ ਬਦਲੋ', bookingHistory: 'ਬੁਕਿੰਗ ਇਤਿਹਾਸ',
    deleteAccount: 'ਖਾਤਾ ਮਿਟਾਓ', completed: 'ਪੂਰਾ', upcoming: 'ਆਉਣ ਵਾਲਾ',
    signIn: 'ਸਾਈਨ ਇਨ', passenger: 'ਯਾਤਰੀ', adminLabel: 'ਪ੍ਰਬੰਧਕ',
    mobileNumber: 'ਮੋਬਾਈਲ ਨੰਬਰ', employeeId: 'ਕਰਮਚਾਰੀ ਆਈਡੀ',
    sendOtp: 'OTP ਭੇਜੋ', verifyOtp: 'ਤਸਦੀਕ ਕਰੋ',
    continueGoogle: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ', enterOtp: 'OTP ਦਾਖਲ ਕਰੋ',
    otpSent: 'OTP ਭੇਜਿਆ ਗਿਆ',
    cancel: 'ਰੱਦ ਕਰੋ', save: 'ਸੁਰੱਖਿਅਤ ਕਰੋ', delete: 'ਮਿਟਾਓ', edit: 'ਸੰਪਾਦਿਤ ਕਰੋ',
    add: 'ਜੋੜੋ', close: 'ਬੰਦ ਕਰੋ', loading: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...', error: 'ਗਲਤੀ',
    darkMode: 'ਡਾਰਕ ਮੋਡ', lightMode: 'ਲਾਈਟ ਮੋਡ', settings: 'ਸੈਟਿੰਗਾਂ ਅਤੇ ਪ੍ਰੋਫਾਈਲ',
    // Extra Legacy Compatibility
    nav_home: 'ਹੋਮ', nav_search: 'ਖੋਜੋ', nav_tracking: 'ਟ੍ਰੈਕਿੰਗ', nav_schedule: 'ਸਮਾਂ-ਸਾਰਣੀ',
    home_title: 'ਐਕਸਪਲੋਰ HR', home_subtitle: 'ਅੱਜ ਤੁਸੀਂ ਕਿੱਥੇ ਜਾ ਰਹੇ ਹੋ?',
    services: 'ਸੇਵਾਵਾਂ', quick_routes: 'ਰੂਟ', quick_nearby: 'ਨੇੜੇ',
    quick_schedule: 'ਸਮਾਂ-ਸਾਰਣੀ', quick_tracking: 'ਟ੍ਰੈਕਿੰਗ', recent_trips: 'ਹਾਲੀਆ ਯਾਤਰਾਵਾਂ',
    clear: 'ਸਾਫ਼ ਕਰੋ', live_tracks: 'ਲਾਈਵ ਟ੍ਰੈਕ', view_map: 'ਨਕਸ਼ਾ ਦੇਖੋ',
    smart_ticketing: 'ਸਮਾਰਟ ਟਿਕਟਿੰਗ', promo_desc: 'HR ਐਪ ਨਾਲ ਪਹਿਲੀ ਟਿਕਟ ਬੁੱਕ ਕਰੋ ਅਤੇ ਕੈਸ਼ਬੈਕ ਪਾਓ।', get_started: 'ਸ਼ੁਰੂ ਕਰੋ',
    language: 'ਭਾਸ਼ਾ', book_tickets: 'ਟਿਕਟ ਬੁੱਕ ਕਰੋ', find_buses: 'ਬੱਸਾਂ ਖੋਜੋ',
    fare: 'ਕਿਰਾਇਆ', calculate_fare: 'ਕਿਰਾਇਆ ਚੈੱਕ ਕਰੋ',
    live: 'ਲਾਈਵ', scheduled: 'ਸਮਾਂ ਸਾਰਣੀ', departure: 'ਰਵਾਨਗੀ',
    registry: 'ਰਜਿਸਟਰੀ', youAreHere: 'ਤੁਸੀਂ ਇੱਥੇ ਹੋ',
    check_fare: 'ਕਿਰਾਇਆ ਚੈੱਕ ਕਰੋ', bus_stops: 'ਬੱਸ ਸਟਾਪ',
    origin: 'ਸ਼ੁਰੂਆਤ', destination: 'ਮੰਜਿਲ', recent: 'ਹਾਲੀਆ',
  },
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;
export type Translations = typeof translations;

const languageSlice = createSlice({
  name: 'language',
  initialState: {
    current: (localStorage.getItem('language') as Language) ?? 'en',
    translations,
  },
  reducers: {
    setLanguage(state, action: PayloadAction<Language>) {
      state.current = action.payload;
      localStorage.setItem('language', action.payload);
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export const { setBuses, updateLocation, setLoading } = busSlice.actions;
export const { toggleTheme } = themeSlice.actions;
export const { setLanguage } = languageSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    buses: busSlice.reducer,
    theme: themeSlice.reducer,
    language: languageSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
