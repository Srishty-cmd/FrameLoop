'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from './api';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

type Status = 'loading' | 'authenticated' | 'guest';

interface AuthContextValue {
  status: Status;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    password: string;
    fullName: string;
  }) => Promise<{ emailConfirmationRequired: boolean }>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * UI convenience only: the browser asks the API "who am I?" and shows/hides pages accordingly.
 * Real protection is enforced by the backend on every request.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ status: Status; user: User | null }>({
    status: 'loading',
    user: null,
  });

  useEffect(() => {
    let cancelled = false;
    api<{ user: User }>('/auth/me')
      .then((d) => !cancelled && setState({ status: 'authenticated', user: d.user }))
      .catch((e) => {
        if (cancelled) return;
        if (!(e instanceof ApiError) || e.status !== 0) setState({ status: 'guest', user: null });
        else setState({ status: 'guest', user: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const d = await api<{ user: User }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setState({ status: 'authenticated', user: d.user });
  }, []);

  const register = useCallback(
    async (input: { email: string; password: string; fullName: string }) => {
      const d = await api<{ user: User; emailConfirmationRequired: boolean }>('/auth/register', {
        method: 'POST',
        body: input,
      });
      if (!d.emailConfirmationRequired) setState({ status: 'authenticated', user: d.user });
      return { emailConfirmationRequired: d.emailConfirmationRequired };
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setState({ status: 'guest', user: null });
    }
  }, []);

  const setUser = useCallback((user: User) => setState({ status: 'authenticated', user }), []);

  const value = useMemo(
    () => ({ ...state, login, register, logout, setUser }),
    [state, login, register, logout, setUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
