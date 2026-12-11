import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  ListChecks,
  Menu,
  Play,
  Send,
  Timer,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface PreviewTask {
  id: string;
  title: string;
  course: string;
  priority: string;
  done: boolean;
}

const INITIAL_PREVIEW_TASKS: PreviewTask[] = [
  {
    id: 'p1',
    title: 'Organic Chemistry Problem Set 4',
    course: 'CHEM 210',
    priority: 'High priority',
    done: false,
  },
  {
    id: 'p2',
    title: 'Linear Algebra Eigenvalues Review',
    course: 'MATH 240',
    priority: 'Medium priority',
    done: true,
  },
  {
    id: 'p3',
    title: 'Macroeconomics Essay Outline',
    course: 'ECON 102',
    priority: 'High priority',
    done: false,
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTasks, setPreviewTasks] = useState<PreviewTask[]>(INITIAL_PREVIEW_TASKS);
  const [previewTab, setPreviewTab] = useState<'tasks' | 'timer'>('tasks');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactErrors, setContactErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const togglePreviewTask = (id: string) => {
    setPreviewTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const completedPreviewCount = previewTasks.filter((t) => t.done).length;
  const previewRate = Math.round((completedPreviewCount / previewTasks.length) * 100);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; email?: string; message?: string } = {};

    if (contactName.trim().length < 2) {
      errs.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (contactMessage.trim().length < 10) {
      errs.message = 'Please enter a message of at least 10 characters.';
    }

    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    showToast('Thanks for reaching out! Your message has been received.', 'success');
  };

  return (
    <div id="home" className="min-h-screen bg-[#F8F9FC] text-[#202033]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F8F9FC]/90 backdrop-blur-md border-b border-[#E6E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand */}
          <Link to="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] rounded-lg">
            <Logo />
          </Link>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#77788A]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="hover:text-[#202033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#202033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#202033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="hover:text-[#202033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Auth Actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-[#202033] hover:text-[#635BFF] transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-[#202033] hover:bg-white border border-transparent hover:border-[#E6E8F0] transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E6E8F0] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-1">
              {[
                { label: 'Home', id: 'home' },
                { label: 'Features', id: 'features' },
                { label: 'About', id: 'about' },
                { label: 'Contact', id: 'contact' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#202033] hover:bg-[#F8F9FC] rounded-lg"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E6E8F0] flex flex-col gap-2">
              {user ? (
                <Link
                  to="/dashboard"
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] rounded-xl"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-[#202033] border border-[#E6E8F0] rounded-xl"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#635BFF] rounded-xl"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-medium text-[#635BFF]">
                Built for college students and focused learners
              </p>

              <h1
                className="font-display font-bold text-[#202033] tracking-tight leading-[1.1] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
              >
                Make Every Day a Productive Day.
              </h1>

              <p className="text-base sm:text-lg text-[#77788A] leading-relaxed max-w-xl">
                Plan smarter, stay focused and achieve your goals with your personal productivity
                companion. Organize assignments, schedule study blocks, and run distraction-free
                Pomodoro sessions in one quiet workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={user ? '/dashboard' : '/signup'}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-[#202033] bg-white border border-[#E6E8F0] hover:bg-[#EEEAFE]/40 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Features
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#77788A]">
                <span>Instant local workspace</span>
                <span aria-hidden="true">·</span>
                <span>No credit card required</span>
                <span aria-hidden="true">·</span>
                <span>Works right in your browser</span>
              </div>
            </div>

            {/* Right Interactive Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-[#E6E8F0] shadow-[0_20px_50px_-15px_rgba(32,32,51,0.08)] overflow-hidden">
                {/* Preview Window Bar */}
                <div className="px-5 py-3.5 border-b border-[#E6E8F0] flex items-center justify-between gap-4 bg-[#F8F9FC]/60">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#77788A]">
                    <span className="text-[#202033] font-semibold">Today&apos;s Workspace</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{previewRate}% complete</span>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[#F1F2F7] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('tasks')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        previewTab === 'tasks'
                          ? 'bg-white text-[#202033] shadow-2xs'
                          : 'text-[#77788A] hover:text-[#202033]'
                      }`}
                    >
                      Tasks &amp; Study
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('timer')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        previewTab === 'timer'
                          ? 'bg-white text-[#202033] shadow-2xs'
                          : 'text-[#77788A] hover:text-[#202033]'
                      }`}
                    >
                      Focus Timer
                    </button>
                  </div>
                </div>

                {/* Preview Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  {/* Top Metric Strip */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E6E8F0]">
                      <p className="text-xs text-[#77788A]">Tasks Done</p>
                      <p className="mt-1 text-xl font-display font-bold text-[#202033] tabular-nums">
                        {completedPreviewCount}/{previewTasks.length}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F9FC] border border-[#E6E8F0]">
                      <p className="text-xs text-[#77788A]">Study Planned</p>
                      <p className="mt-1 text-xl font-display font-bold text-[#202033] tabular-nums">
                        2h 15m
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#EEEAFE]/70 border border-[#635BFF]/20">
                      <p className="text-xs text-[#635BFF] font-medium">Focus Block</p>
                      <p className="mt-1 text-xl font-display font-bold text-[#635BFF] tabular-nums">
                        25:00
                      </p>
                    </div>
                  </div>

                  {previewTab === 'tasks' ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#77788A]">
                        <span>Interactive checklist — click to toggle</span>
                        <span className="tabular-nums">{previewRate}%</span>
                      </div>

                      <div className="divide-y divide-[#E6E8F0] border border-[#E6E8F0] rounded-xl overflow-hidden">
                        {previewTasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => togglePreviewTask(task.id)}
                            className="w-full px-4 py-3 bg-white hover:bg-[#F8F9FC] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                  task.done
                                    ? 'bg-[#635BFF] border-[#635BFF] text-white'
                                    : 'border-[#CBD0E0] bg-white'
                                }`}
                              >
                                {task.done && <Check className="w-3.5 h-3.5" />}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium truncate ${
                                    task.done
                                      ? 'line-through text-[#77788A]'
                                      : 'text-[#202033]'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <p className="text-xs text-[#77788A]">
                                  {task.course} · {task.priority}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`text-xs font-medium shrink-0 ${
                                task.done ? 'text-emerald-600' : 'text-[#635BFF]'
                              }`}
                            >
                              {task.done ? 'Completed' : 'Pending'}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Upcoming Study Bar */}
                      <div className="pt-1 flex items-center justify-between px-4 py-3 rounded-xl bg-[#F8F9FC] border border-[#E6E8F0]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#EEEAFE] text-[#635BFF] flex items-center justify-center">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#202033]">
                              Graph Algorithms Practice
                            </p>
                            <p className="text-xs text-[#77788A]">
                              Today at 5:30 PM · 45 min study session
                            </p>
                          </div>
                        </div>
                        <Clock className="w-4 h-4 text-[#77788A] shrink-0" />
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 flex flex-col items-center text-center space-y-4">
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke="#EEEAFE"
                            strokeWidth="8"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="52"
                            fill="none"
                            stroke="#635BFF"
                            strokeWidth="8"
                            strokeDasharray={2 * Math.PI * 52}
                            strokeDashoffset={2 * Math.PI * 52 * 0.28}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-mono text-2xl font-semibold text-[#202033] tabular-nums">
                            18:04
                          </span>
                          <span className="text-xs text-[#77788A]">Focus Session</span>
                        </div>
                      </div>
                      <p className="text-sm text-[#77788A] max-w-xs">
                        Stay on track with 25-minute deep work intervals and guided 5-minute breaks.
                      </p>
                      <Link
                        to={user ? '/dashboard/timer' : '/signup'}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-lg transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Launch Live Timer
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="py-20 bg-white border-y border-[#E6E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#635BFF]">Core Capabilities</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#202033] tracking-tight text-balance">
              Everything you need to own your semester.
            </h2>
            <p className="mt-3 text-base text-[#77788A] leading-relaxed">
              Four focused workflows designed to replace scattered sticky notes, messy calendars,
              and distracting browser tabs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                num: '01.',
                icon: ListChecks,
                title: 'Smart Task Management',
                description:
                  'Capture assignments, labs, and readings with clear High, Medium, or Low priorities, due-date indicators, and instant search filtering.',
                detail: 'All, Pending, and Completed views keep upcoming deadlines effortless to scan.',
              },
              {
                num: '02.',
                icon: CalendarDays,
                title: 'Study Planning',
                description:
                  'Map out subject-specific study blocks with start times, durations, and session notes across Today, Upcoming, and Completed lists.',
                detail: 'Turn vague intentions like "study biology" into scheduled, timed blocks.',
              },
              {
                num: '03.',
                icon: Timer,
                title: 'Focus Timer',
                description:
                  'Run accurate 25-minute Pomodoro sprints paired with 5-minute short breaks and 15-minute long breaks—timed reliably even across inactive tabs.',
                detail: 'Optional chime alert and seamless mode switching keep momentum high.',
              },
              {
                num: '04.',
                icon: BarChart3,
                title: 'Productivity Tracking',
                description:
                  'Monitor daily completion rates, weekly activity charts, and completed focus sessions calculated directly from your real stored work.',
                detail: 'Spot your most consistent study days and keep your streak moving forward.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-7 rounded-2xl bg-[#F8F9FC] border border-[#E6E8F0] hover:border-[#635BFF]/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="w-11 h-11 rounded-xl bg-[#EEEAFE] text-[#635BFF] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-medium text-[#77788A]">
                        {feature.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold text-[#202033]">
                      {feature.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#77788A] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                  <p className="mt-5 pt-4 border-t border-[#E6E8F0] text-xs sm:text-sm text-[#202033]/80">
                    {feature.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="about" className="py-20 bg-[#F8F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-sm font-medium text-[#635BFF]">Why FocusFlow</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#202033] tracking-tight text-balance">
                Calm structure for busy academic weeks.
              </h2>
              <p className="text-base text-[#77788A] leading-relaxed">
                Most tools overwhelm students with complex project boards. FocusFlow narrows your
                attention to what matters today so you finish coursework on time and still protect
                your evenings.
              </p>

              {/* Attributable Student Feedback adjacent to claim */}
              <div className="p-5 rounded-2xl bg-white border border-[#E6E8F0] space-y-3">
                <p className="text-sm text-[#202033] leading-relaxed">
                  &ldquo;Before FocusFlow, I bounced between three apps and still missed lab prep.
                  Scheduling 45-minute study blocks alongside a live Pomodoro timer helped me finish
                  finals prep four days ahead of schedule.&rdquo;
                </p>
                <div className="text-xs text-[#77788A]">
                  <span className="font-semibold text-[#202033]">Maya Patel</span>
                  <span aria-hidden="true"> · </span>
                  <span>B.S. Computer Science Junior, State University</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Stay organized',
                  text: 'Keep every assignment, due date, and course priority in one structured list so nothing slips through during midterms.',
                },
                {
                  title: 'Avoid procrastination',
                  text: 'Pair daunting tasks with a single 25-minute focus sprint. Getting started is effortless when the timer handles pacing.',
                },
                {
                  title: 'Build consistent study habits',
                  text: 'Reserve dedicated study sessions by subject and time of day, turning last-minute cramming into steady daily progress.',
                },
                {
                  title: 'Track daily progress',
                  text: 'See your daily completion rate and 7-day study activity update in real time as you check off tasks and finish focus rounds.',
                },
              ].map((benefit, index) => (
                <div
                  key={benefit.title}
                  className="p-6 rounded-2xl bg-white border border-[#E6E8F0] space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#635BFF] shrink-0" />
                    <h3 className="font-display text-lg font-semibold text-[#202033]">
                      {benefit.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#77788A] leading-relaxed">{benefit.text}</p>
                  <p className="text-xs font-mono text-[#77788A]/80 pt-1">
                    Habit pillar 0{index + 1}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Call-to-Action Banner */}
      <section className="py-16 bg-white border-y border-[#E6E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#202033] text-white px-6 py-12 sm:px-12 sm:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Your productive journey starts today.
              </h2>
              <p className="text-sm sm:text-base text-white/75">
                Create your free local workspace in seconds and organize your tasks, study plan, and
                daily focus blocks.
              </p>
            </div>
            <Link
              to={user ? '/dashboard' : '/signup'}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-[#F8F9FC]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-[#635BFF]">Contact</p>
            <h2 className="font-display text-3xl font-bold text-[#202033] tracking-tight">
              Questions or feedback?
            </h2>
            <p className="text-sm sm:text-base text-[#77788A]">
              Send us a note about student workflows, feature ideas, or campus groups.
            </p>
          </div>

          <div className="mt-10 bg-white rounded-2xl border border-[#E6E8F0] p-6 sm:p-8">
            {contactSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#202033]">
                  Message received
                </h3>
                <p className="text-sm text-[#77788A] max-w-md mx-auto">
                  Thank you for writing in. We appreciate your feedback on FocusFlow.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSubmitted(false)}
                  className="mt-2 px-4 py-2 text-sm font-medium text-[#635BFF] hover:bg-[#EEEAFE]/60 rounded-xl transition-colors cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#202033] mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Jordan Lee"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                    />
                    {contactErrors.name && (
                      <p className="mt-1 text-xs text-red-600">{contactErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#202033] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="jordan@university.edu"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                    />
                    {contactErrors.email && (
                      <p className="mt-1 text-xs text-red-600">{contactErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#202033] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share how you plan to use FocusFlow..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 focus:border-[#635BFF]"
                  />
                  {contactErrors.message && (
                    <p className="mt-1 text-xs text-red-600">{contactErrors.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#635BFF] hover:bg-[#5046E5] rounded-xl transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Send Message
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E6E8F0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="space-y-2 max-w-sm">
              <Logo size="sm" />
              <p className="text-sm text-[#77788A] leading-relaxed">
                Your personal student productivity companion for daily tasks, study blocks, and
                deep focus sessions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-medium text-[#77788A]">
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="hover:text-[#202033] transition-colors cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="hover:text-[#202033] transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="hover:text-[#202033] transition-colors cursor-pointer"
              >
                Contact
              </button>
              <Link to="/login" className="hover:text-[#202033] transition-colors">
                Login
              </Link>
              <Link to="/signup" className="text-[#635BFF] hover:text-[#5046E5] transition-colors">
                Get Started
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E6E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#77788A]">
            <p>&copy; {new Date().getFullYear()} FocusFlow. All rights reserved.</p>
            <p>Designed for students · Local-first browser storage</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
