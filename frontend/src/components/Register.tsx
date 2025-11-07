import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pwd: string) => {
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  switch (score) {
    case 0:
    case 1:
      return { label: 'Weak', color: 'bg-red-400', pct: 25 };
    case 2:
      return { label: 'Fair', color: 'bg-yellow-400', pct: 50 };
    case 3:
      return { label: 'Good', color: 'bg-green-400', pct: 75 };
    case 4:
      return { label: 'Strong', color: 'bg-green-600', pct: 100 };
    default:
      return { label: 'Weak', color: 'bg-red-400', pct: 25 };
  }
};

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Lock page scroll while on this route so the form never scrolls.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev || 'auto';
    };
  }, []);

  const pwdStrength = getPasswordStrength(password);

  const validate = () => {
    if (!emailRegex.test(email)) return 'Please enter a valid email address.';
    if (!username || username.length < 3) return 'Username must be at least 3 characters.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!agree) return 'You must agree to the Terms of Service.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldError(null);

    const validationError = validate();
    if (validationError) {
      setFieldError(validationError);
      return;
    }

    setLoading(true);
    try {
      await register({ email, username, password });
      navigate('/'); // logged in by register flow
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // h-screen fixes container exactly to viewport height
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4">
      {/* tighter card: p-6, max-w-md, overflow-hidden */}
      <div className="bg-white/95 backdrop-blur-sm p-6 rounded-xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden">
        <header className="mb-3 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">Create an account</h1>
          <p className="text-xs text-gray-600 mt-1">Quick setup — secure access</p>
        </header>

        {error && (
          <div className="mb-3 p-2 bg-red-100 border border-red-300 text-red-800 rounded-md text-sm">
            {error}
          </div>
        )}

        {fieldError && (
          <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md text-sm">
            {fieldError}
          </div>
        )}

        {/* Reduced spacing (space-y-4) and smaller input padding (py-2) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="you@company.com"
              required
              disabled={loading}
              aria-invalid={!emailRegex.test(email) && email.length > 0}
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="your-username"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="Create a strong password"
                required
                disabled={loading}
                aria-describedby="password-strength"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2 top-2/4 -translate-y-2/4 text-xs text-gray-600 px-2 py-1 rounded hover:bg-gray-100"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={0}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="mt-2" id="password-strength" aria-live="polite">
              <div className="flex items-center justify-between text-[11px] text-gray-600">
                <span>Strength: <span className="font-medium">{pwdStrength.label}</span></span>
                <span>{password.length} / 20</span>
              </div>
              <div className="mt-1 w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`${pwdStrength.color} h-full rounded-full transition-all`}
                  style={{ width: `${Math.min(pwdStrength.pct, 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              placeholder="Repeat your password"
              required
              disabled={loading}
              aria-invalid={confirmPassword.length > 0 && confirmPassword !== password}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="agree"
              type="checkbox"
              checked={agree}
              onChange={() => setAgree((a) => !a)}
              disabled={loading}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="agree" className="text-sm text-gray-700">
              I agree to the <Link to="/terms" className="text-blue-600 hover:underline">Terms</Link> & <Link to="/privacy" className="text-blue-600 hover:underline">Privacy</Link>.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center text-sm">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating...
              </span>
            ) : (
              'Create account'
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
