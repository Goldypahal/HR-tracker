// src/store/index.ts
import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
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

export const { setCredentials, updateUser, logout } = authSlice.actions;
export const { setBuses, updateLocation, setLoading } = busSlice.actions;
export const { toggleTheme } = themeSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    buses: busSlice.reducer,
    theme: themeSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
