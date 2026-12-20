import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/api/auth.api.js';
import { isSessionRejected, onSessionExpired, refreshSession, tokenStore } from '@/api/http.js';
import { AuthContext } from './auth-context.js';

/** Extra attempts to restore the session when the network fails on page load (1 s, 2 s, 4 s). */
const RESTORE_RETRIES = 3;

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null });

  // Restore the session from the refresh cookie on first load.
  useEffect(() => {
    let cancelled = false;
    // A refused session means "signed out"; a network or server failure is retried
    // a few times first, so a brief outage during a reload doesn't sign anyone out.
    const restore = async () => {
      for (let attempt = 0; ; attempt += 1) {
        try {
          const { user } = await refreshSession();
          if (!cancelled) setState({ status: 'authenticated', user });
          return;
        } catch (err) {
          if (cancelled) return;
          if (isSessionRejected(err) || err?.response?.status === 400 || attempt >= RESTORE_RETRIES) {
            setState({ status: 'guest', user: null });
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
        }
      }
    };
    restore();

    const unsubscribe = onSessionExpired(() => setState({ status: 'guest', user: null }));
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  /** Adopt a session issued by the API (sign-in or registration). */
  const establishSession = useCallback(({ accessToken, user }) => {
    tokenStore.set(accessToken);
    setState({ status: 'authenticated', user });
    return user;
  }, []);

  const login = useCallback(
    async (identifier, password) => establishSession(await authApi.login(identifier, password)),
    [establishSession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      tokenStore.clear();
      setState({ status: 'guest', user: null });
    }
  }, []);

  const setUser = useCallback((user) => {
    setState((current) => ({ ...current, user }));
  }, []);

  const refreshUser = useCallback(async () => {
    const user = await authApi.me();
    setUser(user);
    return user;
  }, [setUser]);

  const value = useMemo(
    () => ({ ...state, login, logout, setUser, refreshUser, establishSession }),
    [state, login, logout, setUser, refreshUser, establishSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
