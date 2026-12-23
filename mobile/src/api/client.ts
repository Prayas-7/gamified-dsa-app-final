import axios, { AxiosError } from 'axios';
import { API_URL } from '../config';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  // Render's free tier can take ~30s to wake up, so be patient before giving up
  timeout: 35000,
  // Tells the server to return the token in the body instead of a browser cookie
  headers: { 'X-Client': 'mobile' },
});

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    // An expired or revoked token on a protected call means the user must sign in again.
    // (Login itself also returns 401 for a wrong password, which must stay on the form.)
    const url = error.config?.url ?? '';
    if (error.response?.status === 401 && authToken && !url.startsWith('/auth/login')) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

/** True when the request never got an answer (offline, server asleep, timeout). */
export const isNetworkError = (error: unknown): boolean =>
  axios.isAxiosError(error) && !error.response;

/** A message that is safe to show to the user. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the server. Check your connection; it may be waking up, so try again in a moment.';
    const message = (error.response.data as { message?: unknown } | undefined)?.message;
    if (typeof message === 'string' && message) return message;
    if (error.response.status === 429) return 'Too many attempts. Please wait a bit and try again.';
  }
  return fallback;
}
