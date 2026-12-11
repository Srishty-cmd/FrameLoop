import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from './api';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ADMIN';
}

/** forbidden = signed in but not (or no longer) an admin. */
type Status = 'loading' | 'authenticated' | 'guest' | 'forbidden';

interface AuthContextValue {
  status: Status;
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ status: Status; user: AdminUser | null }>({
    status: 'loading',
    user: null,
  });

  useEffect(() => {
    let cancelled = false;
    api<{ user: AdminUser }>('/admin/auth/me')
      .then((d) => !cancelled && setState({ status: 'authenticated', user: d.user }))
      .catch((e) => {
        if (cancelled) return;
        setState({
          status: e instanceof ApiError && e.status === 403 ? 'forbidden' : 'guest',
          user: null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const d = await api<{ user: AdminUser }>('/admin/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setState({ status: 'authenticated', user: d.user });
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/admin/auth/logout', { method: 'POST' });
    } finally {
      setState({ status: 'guest', user: null });
    }
  }, []);

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
