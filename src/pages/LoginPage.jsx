import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../hooks/useAuth';

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await api.get('/captcha');
      setCaptchaId(res.data.data.captcha_id);
      setCaptchaImage(res.data.data.image);
      setCaptchaCode('');
    } catch {
      setError('Unable to load verification code. Please refresh.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  if (user) {
    return <Navigate to="/projects" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!STRONG_PASSWORD_REGEX.test(password)) {
        setError(
          'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.'
        );
        return;
      }
      if (password !== passwordConfirmation) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
          captcha_id: captchaId,
          captcha_code: captchaCode,
        });
      }
      navigate('/projects');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const firstKey = Object.keys(apiErrors)[0];
        setError(apiErrors[firstKey][0]);
      } else {
        setError(err.response?.data?.message || 'Authentication failed.');
      }
      if (mode === 'register') {
        loadCaptcha();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs">
          <div className="mb-5">
            <h1 className="text-xl font-semibold text-slate-900">
              {mode === 'login' ? 'Sign in to ProjectTracker' : 'Create an account'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Task and project management workspace
            </p>
          </div>

          <div className="flex border-b border-slate-200 mb-5 text-sm">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`pb-2.5 pr-4 font-medium border-b-2 cursor-pointer ${
                mode === 'login'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                loadCaptcha();
              }}
              className={`pb-2.5 px-4 font-medium border-b-2 cursor-pointer ${
                mode === 'register'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900"
                  placeholder="Jane Doe"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900"
                placeholder="••••••••"
              />
              {mode === 'register' && (
                <p className="text-xs text-slate-500 mt-1">
                  Minimum 8 characters with uppercase, lowercase, a number, and a symbol.
                </p>
              )}
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Security Verification
                  </label>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="border border-slate-200 rounded-md bg-slate-50 h-[52px] w-[180px] flex items-center justify-center overflow-hidden">
                      {captchaImage ? (
                        <img
                          src={captchaImage}
                          alt="Captcha verification code"
                          className="h-[52px] w-[180px] select-none"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">Loading...</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={loadCaptcha}
                      disabled={captchaLoading}
                      className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      {captchaLoading ? 'Refreshing...' : 'Refresh'}
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    autoComplete="off"
                    value={captchaCode}
                    onChange={(e) => setCaptchaCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 tracking-wider"
                    placeholder="Enter the 6-character code"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2 px-4 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
