// src/api/services.ts
import api from './config';
import type {
  User, Bus, RouteResult, ScheduleEntry,
  Complaint, FaqItem, Notification, RecentRoute
} from '../types';

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  sendOtp: (phone: string, isAdmin = false, employeeId?: string) =>
    api.post('/auth/send-otp', { phone, isAdmin, employeeId }),

  verifyOtp: (phone: string, otp: string) =>
    api.post<{ user: User; accessToken: string; refreshToken: string }>(
      '/auth/verify-otp', { phone, otp }
    ),
};

// ── Buses ─────────────────────────────────────────────────────────────────────
export const busApi = {
  getAll: () => api.get<Bus[]>('/buses'),
  create: (data: Partial<Bus>) => api.post<Bus>('/buses', data),
  update: (id: string, data: Partial<Bus>) => api.put<Bus>(`/buses/${id}`, data),
  delete: (id: string) => api.delete(`/buses/${id}`),
};

// ── Routes ────────────────────────────────────────────────────────────────────
export const routeApi = {
  search: (from: string, to: string) =>
    api.get<{ results: RouteResult[]; isNearest: boolean }>(
      `/routes?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    ),
};

// ── Schedules ─────────────────────────────────────────────────────────────────
export const scheduleApi = {
  getAll: (from?: string, to?: string) =>
    api.get<ScheduleEntry[]>(
      `/schedules${from && to ? `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}` : ''}`
    ),
  create: (data: Partial<ScheduleEntry>) => api.post<ScheduleEntry>('/schedules', data),
  update: (id: string, data: Partial<ScheduleEntry>) =>
    api.put<ScheduleEntry>(`/schedules/${id}`, data),
  delete: (id: string) => api.delete(`/schedules/${id}`),
};

// ── Complaints ────────────────────────────────────────────────────────────────
export const complaintApi = {
  getAll: () => api.get<Complaint[]>('/complaints'),
  create: (data: { title: string; description: string; busNumber?: string }) =>
    api.post<Complaint>('/complaints', data),
  update: (id: string, data: { status: string; resolution?: string }) =>
    api.put<Complaint>(`/complaints/${id}`, data),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationApi = {
  getAll: () => api.get<Notification[]>('/notifications'),
  create: (data: { title: string; body: string; type: string }) =>
    api.post<Notification>('/notifications', data),
};

// ── FAQ ───────────────────────────────────────────────────────────────────────
export const faqApi = {
  getAll: () => api.get<FaqItem[]>('/faq'),
  create: (data: { question: string; answer: string }) =>
    api.post<FaqItem>('/faq', data),
  update: (id: string, data: { question: string; answer: string }) =>
    api.put<FaqItem>(`/faq/${id}`, data),
  delete: (id: string) => api.delete(`/faq/${id}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const userApi = {
  getMe: () => api.get<User>('/users/me'),
  updateMe: (data: { name: string; email?: string }) =>
    api.put<User>('/users/me', data),
  deleteMe: () => api.delete('/users/me'),
  getRecentRoutes: () => api.get<RecentRoute[]>('/users/recent-routes'),
  saveRecentRoute: (fromCity: string, toCity: string) =>
    api.post('/users/recent-routes', { fromCity, toCity }),
};
