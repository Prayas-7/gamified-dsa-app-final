import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/endpoints';
import { isNetworkError, setAuthToken, setUnauthorizedHandler } from '../api/client';
import { tokenStorage } from '../api/storage';
import type { ProgressResult, User } from '../api/types';

type Status = 'loading' | 'signedOut' | 'signedIn' | 'unreachable';

interface AuthValue {
  status: Status;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-read the profile from the server. */
  refresh: () => Promise<void>;
  /** Apply the numbers the server returned after saving progress. */
  applyProgress: (p: ProgressResult) => void;
  setUsername: (username: string) => void;
  deleteAccount: () => Promise<void>;
  retryBoot: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [bootAttempt, setBootAttempt] = useState(0);

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    await tokenStorage.clear().catch(() => {});
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Restore a saved login when the app opens
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await tokenStorage.get().catch(() => null);
      if (!saved) {
        if (!cancelled) setStatus('signedOut');
        return;
      }
      setAuthToken(saved);
      try {
        const me = await authApi.me();
        if (cancelled) return;
        setUser(me);
        setStatus('signedIn');
      } catch (error) {
        if (cancelled) return;
        // Offline or server asleep: keep the login and let the person retry.
        // Anything else (401, deleted account) means the saved login is no good.
        if (isNetworkError(error)) setStatus('unreachable');
        else await clearSession();
      }
    })();
    return () => { cancelled = true; };
  }, [bootAttempt, clearSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => { void clearSession(); });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const startSession = useCallback(async (data: User & { token: string }) => {
    const { token, ...profile } = data;
    await tokenStorage.set(token);
    setAuthToken(token);
    setUser(profile);
    setStatus('signedIn');
  }, []);

  const value = useMemo<AuthValue>(() => ({
    status,
    user,
    login: async (email, password) => startSession(await authApi.login(email, password)),
    signup: async (username, email, password, confirmPassword) =>
      startSession(await authApi.signup(username, email, password, confirmPassword)),
    logout: clearSession,
    refresh: async () => setUser(await authApi.me()),
    applyProgress: (p) =>
      setUser((u) => (u ? { ...u, xp: p.xp, level: p.level, streak: p.streak, completedLevels: p.completedLevels } : u)),
    setUsername: (username) => setUser((u) => (u ? { ...u, username } : u)),
    deleteAccount: async () => {
      await authApi.deleteAccount();
      await clearSession();
    },
    retryBoot: () => { setStatus('loading'); setBootAttempt((n) => n + 1); },
  }), [status, user, startSession, clearSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** For screens that only render when signed in. */
export function useUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error('useUser called while signed out');
  return user;
}
