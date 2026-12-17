import { useEffect, useState, type ReactNode } from 'react';
import { AuthContext } from './auth-context';
import { authApi } from '../api/endpoints';
import { TOKEN_KEY, endSession } from '../api/client';
import { isTokenExpired, tokenExpiry } from '../utils/token';

export default function AuthProvider({ children }: { children: ReactNode }) {
  // Read the saved token once when the app starts, so a refresh keeps you logged in
  // (an already-expired token is dropped, so the user goes straight to the login page)
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (isTokenExpired(saved)) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return saved;
  });

  // Log out automatically at the moment the token expires (if the token tells us when)
  useEffect(() => {
    const exp = tokenExpiry(token);
    if (!exp) return;
    const timer = setTimeout(endSession, Math.max(0, exp - Date.now()));
    return () => clearTimeout(timer);
  }, [token]);

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password);
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
