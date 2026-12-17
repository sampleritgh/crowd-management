import axios from 'axios';
import { isTokenExpired } from '../utils/token';

export const TOKEN_KEY = 'cm_token';

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Session is over (token expired or rejected): forget the token and go to the login page with a message
export function endSession() {
  localStorage.removeItem(TOKEN_KEY);
  if (!window.location.pathname.startsWith('/login')) {
    window.location.replace('/login?expired=1');
  }
}

// Before every request: attach the token (or end the session if it has already expired)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && isTokenExpired(token)) {
    endSession();
    return Promise.reject(new axios.CanceledError('Session expired'));
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: 401/403 on any call except login means the token is no longer valid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login');
    const status = error.response?.status;
    if ((status === 401 || status === 403) && !isLoginCall) {
      endSession();
    }
    return Promise.reject(error);
  }
);
