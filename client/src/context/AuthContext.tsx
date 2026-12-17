import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company_name?: string | null;
  gstin?: string | null;
  role?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  accountType: 'user' | 'admin' | null;
  loading: boolean;
  loginSuccess: (data: { token: string; user: AuthUser; accountType: 'user' | 'admin' }) => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accountType, setAccountType] = useState<'user' | 'admin' | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshAuth = async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setAccountType(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setAccountType(data.accountType);
    } catch {
      setToken(null);
      setUser(null);
      setAccountType(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  const loginSuccess = (data: { token: string; user: AuthUser; accountType: 'user' | 'admin' }) => {
    setToken(data.token);
    setUser(data.user);
    setAccountType(data.accountType);
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken(null);
    setUser(null);
    setAccountType(null);
  };

  return (
    <AuthContext.Provider value={{ user, accountType, loading, loginSuccess, logout, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
