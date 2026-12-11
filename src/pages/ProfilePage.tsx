import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, LogOut, Mail, Save, User as UserIcon } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { AVATAR_COLORS } from '../utils/storage';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { tasks, studySessions, pomodoroLogs } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.name ?? '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor ?? '#635BFF');
  const [nameError, setNameError] = useState('');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  if (!user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setNameError('');
    if (displayName.trim().length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }

    const res = updateProfile({ name: displayName, avatarColor });
    if (!res.ok) {
      setNameError(res.error ?? 'Could not save profile.');
      return;
    }

    showToast('Profile changes saved.', 'success');
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    showToast('Logged out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] tracking-tight">
          Profile &amp; Account
        </h1>
        <p className="mt-1 text-sm text-[#77788A]">
          Manage your display name, avatar color, and local workspace session.
        </p>
      </div>

      {/* Profile Summary Card */}
      <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl text-white font-display text-xl font-bold flex items-center justify-center shrink-0"
            style={{ backgroundColor: avatarColor }}
          >
            {getInitials(displayName || user.name)}
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#202033]">{user.name}</h2>
            <p className="text-sm text-[#77788A] flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              {user.email}
            </p>
            <p className="text-xs text-[#77788A] mt-1">Member since {memberSince}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-[#E6E8F0] text-center">
          <div>
            <p className="font-display text-lg font-bold text-[#202033] tabular-nums">
              {tasks.length}
            </p>
            <p className="text-xs text-[#77788A]">Tasks</p>
          </div>
          <div>
            <p className="font-display text-lg font-bold text-[#202033] tabular-nums">
              {studySessions.length}
            </p>
            <p className="text-xs text-[#77788A]">Sessions</p>
          </div>
          <div>
            <p className="font-display text-lg font-bold text-[#202033] tabular-nums">
              {pomodoroLogs.filter((l) => l.mode === 'focus').length}
            </p>
            <p className="text-xs text-[#77788A]">Focus</p>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="bg-white rounded-2xl border border-[#E6E8F0] p-6 sm:p-8">
        <h3 className="font-display text-lg font-semibold text-[#202033]">Edit Profile</h3>
        <p className="mt-1 text-sm text-[#77788A]">
          Updates appear immediately in your dashboard greeting and header.
        </p>

        <form onSubmit={handleSaveProfile} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#202033] mb-1.5">
              Display name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#77788A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
              />
            </div>
            {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-[#202033] mb-1.5">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] text-[#77788A] border border-[#E6E8F0] rounded-xl cursor-not-allowed"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#202033] mb-2">Avatar color</span>
            <div className="flex flex-wrap items-center gap-3">
              {AVATAR_COLORS.map((color) => {
                const selected = avatarColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAvatarColor(color)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white transition-transform cursor-pointer ${
                      selected ? 'ring-2 ring-offset-2 ring-[#202033] scale-105' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select avatar color ${color}`}
                  >
                    {selected && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E8F0]">
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Demo Auth Info */}
      <div className="rounded-2xl bg-[#F8F9FC] border border-[#E6E8F0] p-5 text-xs text-[#77788A] leading-relaxed">
        Account information, tasks, and study sessions are persisted locally in your browser&apos;s
        LocalStorage under your demo profile. Clearing browser site data will remove locally stored
        records.
      </div>

      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        title="Log out of FocusFlow?"
        message="You will be returned to the login page. Your saved tasks and study sessions will stay safe in this browser."
        confirmLabel="Logout"
        cancelLabel="Cancel"
        variant="primary"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  );
}
