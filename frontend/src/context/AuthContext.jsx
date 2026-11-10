import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getCurrentUser, logout as svcLogout } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const u = await getCurrentUser();
        if (alive && u) setUser(u);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const login = useCallback((userData) => setUser(userData), []);
  const register = useCallback((userData) => setUser(userData), []);
  const logout = useCallback(() => { svcLogout(); setUser(null); }, []);

  const value = useMemo(() => ({
    user, loading, login, register, logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isParent: user?.role === 'parent',
  }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}