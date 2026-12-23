import { api } from './client';
import type { Dashboard, LeaderboardEntry, ProgressResult, User } from './types';

export type AuthResponse = User & { token: string };

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),
  signup: (username: string, email: string, password: string, confirmPassword: string) =>
    api.post<AuthResponse>('/auth/signup', { username, email, password, confirmPassword }).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
  rename: (newUsername: string) =>
    api.put<{ username: string }>('/auth/rename', { newUsername }).then((r) => r.data),
  deleteAccount: () => api.delete('/auth/delete-account'),
  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (email: string, otp: string, newPassword: string) =>
    api.post<{ message: string }>('/auth/reset-password', { email, otp, newPassword }).then((r) => r.data),
};

export const gameApi = {
  dashboard: () => api.get<Dashboard>('/game/dashboard').then((r) => r.data),
  leaderboard: () => api.get<LeaderboardEntry[]>('/game/leaderboard').then((r) => r.data),
  /** The server decides the XP; we only say which level and in which mode. */
  saveProgress: (levelId: string, mode: 'story' | 'practice') =>
    api.post<ProgressResult>('/game/progress', { levelId, mode }).then((r) => r.data),
};
