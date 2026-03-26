// src/types/index.ts

export interface User {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  isAdmin: boolean;
  employeeId?: string;
}

export interface Bus {
  id: string;
  busNumber: string;
  routeName: string;
  fromCity: string;
  toCity: string;
  isAC: boolean;
  status: 'active' | 'inactive' | 'delayed' | 'maintenance';
  capacity: number;
  driverName?: string;
  currentLocation?: BusLocation;
}

export interface BusLocation {
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
  timestamp: string;
  gridKey?: string;
}

export interface RouteResult {
  id: string;
  busNumber: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  isAC: boolean;
  availableSeats: number;
  status: string;
  isNearest?: boolean;
  distanceKm?: number;
  daysOfWeek?: string;
  stops?: string[];
}

export interface Schedule {
  id: string;
  busNumber: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  isAC: boolean;
  stops: string[];
  daysOfWeek: string;
  isActive: boolean;
}

export interface Complaint {
  id: string;
  userId: string;
  title: string;
  description: string;
  busNumber?: string;
  status: 'Pending' | 'Under Review' | 'Resolved' | 'Closed';
  resolution?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'info' | 'warning' | 'success';
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface RecentRoute {
  id: string;
  fromCity: string;
  toCity: string;
  searchedAt: string;
}

// Alias used in services.ts
export type ScheduleEntry = Schedule;

export interface BookingHistory {
  id: string;
  busNumber: string;
  fromCity: string;
  toCity: string;
  travelDate: string;
  fare: number;
  status: 'Completed' | 'Upcoming' | 'Cancelled';
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AppState {
  auth: AuthState;
  buses: { items: Bus[]; locations: Record<string, BusLocation>; isLoading: boolean };
  theme: { isDark: boolean };
}
