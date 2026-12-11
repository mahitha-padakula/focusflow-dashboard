import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCheck,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Timer,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { ConfirmDialog } from './ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/tasks', label: 'My Tasks', icon: ListChecks, end: false },
  { to: '/dashboard/planner', label: 'Study Planner', icon: CalendarDays, end: false },
  { to: '/dashboard/timer', label: 'Focus Timer', icon: Timer, end: false },
  { to: '/dashboard/progress', label: 'Progress', icon: BarChart3, end: false },
  { to: '/dashboard/profile', label: 'Profile', icon: UserIcon, end: false },
];

const MOBILE_NAV_ITEMS = NAV_ITEMS.slice(0, 5);

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatTimerMini(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { timerState, notifications, unreadNotificationCount, markAllNotificationsRead } =
    useData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  if (!user) return null;

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#202033] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E6E8F0] z-30">
        <div className="h-16 px-6 flex items-center border-b border-[#E6E8F0]">
          <Link to="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-lg">
            <Logo size="sm" />
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#EEEAFE] text-[#635BFF]'
                      : 'text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.to === '/dashboard/timer' && timerState.isRunning && (
                  <span className="font-mono text-xs tabular-nums text-[#635BFF]">
                    {formatTimerMini(timerState.remainingSeconds)}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E6E8F0]">
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#77788A] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#202033]/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full flex flex-col border-r border-[#E6E8F0] shadow-xl">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#E6E8F0]">
              <Logo size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]"
                aria-label="Close navigation drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#EEEAFE] text-[#635BFF]'
                          : 'text-[#77788A] hover:text-[#202033] hover:bg-[#F8F9FC]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.to === '/dashboard/timer' && timerState.isRunning && (
                      <span className="font-mono text-xs tabular-nums text-[#635BFF]">
                        {formatTimerMini(timerState.remainingSeconds)}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[#E6E8F0]">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setLogoutConfirmOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Top Dashboard Header */}
        <header className="sticky top-0 z-20 bg-[#F8F9FC]/90 backdrop-blur-md border-b border-[#E6E8F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#202033] hover:bg-white border border-transparent hover:border-[#E6E8F0]"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <p className="font-display text-base sm:text-lg font-semibold text-[#202033] truncate">
                  {getTimeGreeting()}, {firstName}!
                </p>
                <p className="text-xs text-[#77788A] truncate hidden sm:block">
                  {formattedToday}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Functional Notifications Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative w-10 h-10 rounded-xl bg-white border border-[#E6E8F0] hover:bg-[#F8F9FC] flex items-center justify-center text-[#202033] transition-colors cursor-pointer"
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#635BFF] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {unreadNotificationCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E6E8F0] shadow-xl overflow-hidden z-40">
                    <div className="px-4 py-3 border-b border-[#E6E8F0] flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[#202033]">
                        Reminders &amp; Schedule
                      </span>
                      {unreadNotificationCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#635BFF] hover:text-[#5046E5] cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E6E8F0]">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <p className="text-sm font-medium text-[#202033]">All caught up</p>
                          <p className="mt-1 text-xs text-[#77788A]">
                            No tasks due today or upcoming study reminders.
                          </p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(n.route);
                            }}
                            className={`w-full px-4 py-3 text-left hover:bg-[#F8F9FC] transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              n.unread ? 'bg-[#EEEAFE]/30' : 'bg-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#202033] truncate">
                                {n.title}
                              </p>
                              <p className="text-xs text-[#77788A] mt-0.5 truncate">
                                {n.subtitle}
                              </p>
                            </div>
                            {n.unread && (
                              <span className="text-[11px] font-medium text-[#635BFF] shrink-0">
                                New
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar */}
              <Link
                to="/dashboard/profile"
                className="flex items-center gap-2.5 p-1 pr-3 rounded-xl bg-white border border-[#E6E8F0] hover:border-[#635BFF]/40 transition-colors"
                title="View profile"
              >
                <span
                  className="w-8 h-8 rounded-lg text-white text-xs font-semibold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: user.avatarColor || '#635BFF' }}
                >
                  {getInitials(user.name)}
                </span>
                <span className="hidden sm:inline text-sm font-medium text-[#202033] max-w-[130px] truncate">
                  {user.name}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Route Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation (Compact <= 56px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#E6E8F0] grid grid-cols-5"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#635BFF]' : 'text-[#77788A]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full px-1">{item.label.replace('My ', '')}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        title="Log out of FocusFlow?"
        message="Your tasks, study sessions, and progress remain saved locally in this browser for your next sign-in."
        confirmLabel="Logout"
        cancelLabel="Stay logged in"
        variant="primary"
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  );
}
