import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Sparkles, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login, loginAsDemoStudent, resetDemoPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  // Demo forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const errs: { email?: string; password?: string } = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Enter your password.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const result = login(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Login failed.');
      return;
    }

    showToast('Welcome back to FocusFlow!', 'success');
    navigate('/dashboard', { replace: true });
  };

  const handleDemoLogin = () => {
    loginAsDemoStudent();
    showToast('Signed in to demo student workspace (Alex Rivera).', 'success');
    navigate('/dashboard', { replace: true });
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetError('Enter a valid registered email address.');
      return;
    }
    if (resetPassword.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    const res = resetDemoPassword(resetEmail, resetPassword);
    if (!res.ok) {
      setResetError(res.error ?? 'Unable to reset password.');
      return;
    }
    setForgotOpen(false);
    setResetEmail('');
    setResetPassword('');
    showToast('Demo account password updated. You can log in now.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col justify-between py-8 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#77788A] hover:text-[#202033] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-2xl border border-[#E6E8F0] shadow-xs p-6 sm:p-8">
          <div className="flex flex-col items-start">
            <Logo />
            <h1 className="mt-6 font-display text-2xl font-bold text-[#202033] tracking-tight">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-[#77788A]">
              Log in to access your tasks, study schedule, and focus timer.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#202033] mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-[#202033]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetError('');
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-[#635BFF] hover:text-[#5046E5] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-11 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#77788A] hover:text-[#202033] rounded-lg cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer"
            >
              Login
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#E6E8F0] space-y-3">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2.5 px-4 text-sm font-medium text-[#635BFF] bg-[#EEEAFE]/70 hover:bg-[#EEEAFE] rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Try Demo Student Account
            </button>
            <p className="text-xs text-[#77788A] text-center leading-relaxed">
              Demo authentication stores accounts in your browser&apos;s LocalStorage for testing
              and is not production-encrypted.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-[#77788A]">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-medium text-[#635BFF] hover:text-[#5046E5]">
              Create one free
            </Link>
          </p>
        </div>
      </div>

      <div className="text-center text-xs text-[#77788A]">
        &copy; {new Date().getFullYear()} FocusFlow
      </div>

      {/* Demo Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202033]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
        >
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#E6E8F0] shadow-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEEAFE] text-[#635BFF] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="forgot-title" className="font-display text-lg font-semibold text-[#202033]">
                    Reset Demo Password
                  </h2>
                  <p className="text-xs text-[#77788A]">Local demo account recovery</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="p-1.5 rounded-lg text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {resetError && (
              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {resetError}
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-[#202033] mb-1">
                  Account email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
              </div>
              <div>
                <label htmlFor="reset-password" className="block text-sm font-medium text-[#202033] mb-1">
                  New password
                </label>
                <input
                  id="reset-password"
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#202033] border border-[#E6E8F0] rounded-xl hover:bg-[#F8F9FC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
