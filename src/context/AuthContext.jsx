import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../services/api';

export const authStorageKey = 'student-project-platform-auth';

const AuthContext = createContext(null);

const getStoredAuth = () => {
  const storedValue = localStorage.getItem(authStorageKey);

  if (!storedValue) {
    return { token: null, user: null };
  }

  try {
    return JSON.parse(storedValue);
  } catch {
    localStorage.removeItem(authStorageKey);
    return { token: null, user: null };
  }
};

const normalizeAuthPayload = (data) => {
  const payload = data?.data ?? data;
  const token = payload?.token ?? payload?.accessToken ?? null;
  const user = payload?.user ?? payload?.student ?? payload?.supervisor ?? payload?.admin ?? null;

  return { token, user };
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth?.token) {
      localStorage.setItem(authStorageKey, JSON.stringify(auth));
      setAuthToken(auth.token);
      return;
    }

    localStorage.removeItem(authStorageKey);
    setAuthToken(null);
  }, [auth]);

  const login = async (credentials) => {
    setLoading(true);

    try {
      const response = await api.post('/auth/login', credentials);
      const nextAuth = normalizeAuthPayload(response.data);

      setAuth(nextAuth);
      return nextAuth;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);

    try {
      const response = await api.post('/auth/register', payload);
      const nextAuth = normalizeAuthPayload(response.data);

      setAuth(nextAuth);
      return nextAuth;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuth({ token: null, user: null });
  };

  const value = useMemo(
    () => ({
      token: auth.token,
      user: auth.user,
      isAuthenticated: Boolean(auth.token),
      role: auth.user?.role ?? null,
      loading,
      login,
      register,
      logout,
    }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
