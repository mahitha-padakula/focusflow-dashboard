import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const errs: {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const result = signup(name, email, password);
    if (!result.ok) {
      setFormError(result.error ?? 'Unable to create account.');
      return;
    }

    showToast('Account created! Welcome to FocusFlow.', 'success');
    navigate('/dashboard', { replace: true });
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
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[#77788A]">
              Start organizing your coursework, study sessions, and daily focus blocks.
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-[#202033] mb-1.5">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya Patel"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-[#202033] mb-1.5">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maya@university.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-[#202033] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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

            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-[#202033] mb-1.5">
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full px-3.5 py-2.5 pr-11 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#77788A] hover:text-[#202033] rounded-lg cursor-pointer"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer"
            >
              Create Account
            </button>
          </form>

          <p className="mt-4 text-xs text-[#77788A] text-center leading-relaxed">
            Demo authentication stores your profile and study data locally in this browser—do not
            use sensitive real-world passwords.
          </p>

          <p className="mt-5 pt-5 border-t border-[#E6E8F0] text-center text-sm text-[#77788A]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#635BFF] hover:text-[#5046E5]">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div className="text-center text-xs text-[#77788A]">
        &copy; {new Date().getFullYear()} FocusFlow
      </div>
    </div>
  );
}
