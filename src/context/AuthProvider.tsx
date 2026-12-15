import { useState, type ReactNode } from 'react';
import { AuthContext } from './auth-context';
import { authApi } from '../api/endpoints';
import { TOKEN_KEY } from '../api/client';

export default function AuthProvider({ children }: { children: ReactNode }) {
  // Read the saved token once when the app starts, so a refresh keeps you logged in
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));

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