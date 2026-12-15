import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest, setAccessToken, setOnUnauthorized, tryRefreshSession } from '@/shared/api/http';
import type { AuthUser, LoginResponse } from '@/shared/types/api';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<AuthUser>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    qc.clear();
  }, [qc]);

  useEffect(() => {
    setOnUnauthorized(clearAuth);
    let mounted = true;
    (async () => {
      const res = await tryRefreshSession();
      if (mounted) {
        setUser(res?.user ?? null);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [clearAuth]);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const res = await apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuthRefresh: true,
    });
    setAccessToken(res.accessToken);
    setUser(res.user);
    qc.clear();
    return res.user;
  }, [qc]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', skipAuthRefresh: true });
    } catch {
      // Ignore network errors on logout
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const changePassword = useCallback(async (oldPassword: string, newPassword: string): Promise<AuthUser> => {
    const res = await apiRequest<LoginResponse>('/auth/change-password', {
      method: 'POST',
      body: { oldPassword, newPassword },
    });
    setAccessToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await apiRequest<AuthUser>('/auth/me');
    setUser(me);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, changePassword, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
