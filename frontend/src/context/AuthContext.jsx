import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getCurrentUser, logout as svcLogout } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Al montar: restaura sesion desde storage (en real: validar token con /auth/me)
    let alive = true;
    (async () => {
      try {
        const u = await getCurrentUser();
        if (alive) setUser(u);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const login = useCallback((userData) => setUser(userData), []);
  const logout = useCallback(() => { svcLogout(); setUser(null); }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, isAuthenticated: !!user }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}