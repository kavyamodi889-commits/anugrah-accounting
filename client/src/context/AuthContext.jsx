import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accountType, setAccountType] = useState(null);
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

  const loginSuccess = (data) => {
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

export function useAuth() {
  return useContext(AuthContext);
}
