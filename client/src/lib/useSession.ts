import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from './axios';
import { useUserStore } from '../store/useStore';

/**
 * Confirms the login with the server and refreshes the cached profile before a
 * protected page renders. Logged-out visitors are sent to /login.
 * The API enforces auth itself; this stops pages showing stale or empty data.
 */
export function useSession() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);
  const logout = useUserStore((s) => s.logout);
  const [status, setStatus] = useState<'checking' | 'ready' | 'error'>('checking');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api.get('/auth/me')
      .then((res) => {
        if (cancelled) return;
        setUser(res.data);
        setStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        if (error?.response?.status === 401) {
          logout();
          router.replace('/login');
        } else {
          setStatus('error');
        }
      });
    return () => { cancelled = true; };
  }, [attempt, router, setUser, logout]);

  const retry = useCallback(() => {
    setStatus('checking');
    setAttempt((n) => n + 1);
  }, []);

  return { status, retry };
}
