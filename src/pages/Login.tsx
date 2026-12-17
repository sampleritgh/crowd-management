import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Logo from '../components/Logo';

const OFFICE_PHOTO =
  'https://images.pexels.com/photos/36631699/pexels-photo-36631699.jpeg?auto=compress&cs=tinysrgb&w=1920';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sessionExpired = params.get('expired') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in? Go straight to the dashboard
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); // stop the browser from reloading the page
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Invalid email or password.');
      } else if (axios.isAxiosError(err) && !err.response) {
        setError('Server not reachable. Please try again.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const field =
    'relative rounded border border-gray-300 focus-within:border-brand focus-within:ring-1 focus-within:ring-brand';
  const floatingLabel =
    "absolute -top-2 left-2 bg-white px-1 text-[11px] text-gray-600 after:content-['_*'] after:text-gray-600";

  return (
    <main className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[#1d2224]">
      {/* Office photo from the Figma design (public/login-bg.png), darkened like the Figma login screen.
          If that file is missing, a similar free Pexels photo is used instead. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('/login-bg.png'), url('${OFFICE_PHOTO}')` }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-black/45" />

      <div className="relative w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-8 md:px-12">
        <h1 className="text-white text-2xl md:text-[28px] leading-tight font-semibold text-center md:text-left">
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <form onSubmit={handleSubmit} noValidate className="w-full max-w-[290px] bg-white rounded-md shadow-xl overflow-hidden">
          <div className="brand-pattern h-24 flex items-center justify-center">
            <Logo />
          </div>

          <div className="p-5 space-y-4">
            <div className={field}>
              <label htmlFor="email" className={floatingLabel}>
                Log In
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded px-2.5 py-2 text-[13px] focus:outline-none"
              />
            </div>

            <div className={field}>
              <label htmlFor="password" className={floatingLabel}>
                Password
              </label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded px-2.5 py-2 pr-10 text-[13px] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 px-2.5 text-gray-700 hover:text-gray-900"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {sessionExpired && !error && (
              <p role="status" className="text-xs text-amber-700">
                Your session has expired. Please log in again.
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full bg-brand hover:bg-brand-dark disabled:opacity-60 text-white text-sm font-medium py-2 rounded"
            >
              {loading ? 'Logging in…' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
