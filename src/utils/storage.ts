import { PomodoroLog, PomodoroTimerState, StudySession, Task, User } from '../types';

const USERS_KEY = 'focusflow_users';
const SESSION_KEY = 'focusflow_session';

export const POMODORO_DURATIONS = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
} as const;

export const AVATAR_COLORS = [
  '#635BFF',
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
];

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getLocalDateISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateISO(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return getLocalDateISO(d);
}

export function getLast7Days(): { date: string; shortDay: string; fullLabel: string }[] {
  const days: { date: string; shortDay: string; fullLabel: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: getLocalDateISO(d),
      shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
      fullLabel: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }
  return days;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return 'No date';
  const today = getLocalDateISO();
  const tomorrow = getOffsetDateISO(1);
  const yesterday = getOffsetDateISO(-1);
  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';
  if (dateStr === yesterday) return 'Yesterday';
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  let h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${suffix}`;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// --- Auth Storage ---

export function getStoredUsers(): User[] {
  return safeRead<User[]>(USERS_KEY, []);
}

export function saveStoredUsers(users: User[]): void {
  safeWrite(USERS_KEY, users);
}

export function getCurrentSessionUserId(): string | null {
  const session = safeRead<{ userId: string } | null>(SESSION_KEY, null);
  return session?.userId ?? null;
}

export function setCurrentSessionUserId(userId: string | null): void {
  if (!userId) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    safeWrite(SESSION_KEY, { userId });
  }
}

// --- Per-User Tasks Storage ---

export function getUserTasks(userId: string): Task[] {
  return safeRead<Task[]>(`focusflow_tasks_${userId}`, []);
}

export function saveUserTasks(userId: string, tasks: Task[]): void {
  safeWrite(`focusflow_tasks_${userId}`, tasks);
}

// --- Per-User Study Sessions Storage ---

export function getUserStudySessions(userId: string): StudySession[] {
  return safeRead<StudySession[]>(`focusflow_sessions_${userId}`, []);
}

export function saveUserStudySessions(userId: string, sessions: StudySession[]): void {
  safeWrite(`focusflow_sessions_${userId}`, sessions);
}

// --- Per-User Pomodoro Logs & Active Timer ---

export function getUserPomodoroLogs(userId: string): PomodoroLog[] {
  return safeRead<PomodoroLog[]>(`focusflow_pomodoro_${userId}`, []);
}

export function saveUserPomodoroLogs(userId: string, logs: PomodoroLog[]): void {
  safeWrite(`focusflow_pomodoro_${userId}`, logs);
}

export function getUserTimerState(userId: string): PomodoroTimerState {
  return safeRead<PomodoroTimerState>(`focusflow_timer_state_${userId}`, {
    mode: 'focus',
    isRunning: false,
    endTimestamp: null,
    remainingSeconds: POMODORO_DURATIONS.focus,
    soundEnabled: true,
    lastCompletedAt: null,
  });
}

export function saveUserTimerState(userId: string, state: PomodoroTimerState): void {
  safeWrite(`focusflow_timer_state_${userId}`, state);
}

export function getReadNotificationIds(userId: string): string[] {
  return safeRead<string[]>(`focusflow_read_notifs_${userId}`, []);
}

export function saveReadNotificationIds(userId: string, ids: string[]): void {
  safeWrite(`focusflow_read_notifs_${userId}`, ids);
}

// --- Sample Data Helper (for Demo Account or Empty State Sample Load) ---

export function createSampleTasks(): Task[] {
  const today = getLocalDateISO();
  const yesterday = getOffsetDateISO(-1);
  const twoDaysAgo = getOffsetDateISO(-2);
  const tomorrow = getOffsetDateISO(1);
  const inThreeDays = getOffsetDateISO(3);

  return [
    {
      id: generateId(),
      title: 'Finish Organic Chemistry Problem Set 4',
      description: 'Complete stereochemistry mechanism problems 1–12 and upload PDF to portal.',
      priority: 'High',
      dueDate: today,
      completed: false,
      completedAt: null,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Review Linear Algebra Eigenvalues Lecture',
      description: 'Summarize diagonalization theorems and work through 3 practice proofs.',
      priority: 'Medium',
      dueDate: today,
      completed: true,
      completedAt: new Date().toISOString(),
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Outline Macroeconomics Research Essay',
      description: 'Draft thesis statement and select 5 peer-reviewed sources from library database.',
      priority: 'High',
      dueDate: tomorrow,
      completed: false,
      completedAt: null,
      createdAt: new Date(Date.now() - 43200000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Submit CS 201 Lab Checkpoint',
      description: 'Verify binary search tree traversal edge cases and push final commit.',
      priority: 'Medium',
      dueDate: yesterday,
      completed: true,
      completedAt: new Date(Date.now() - 86400000).toISOString(),
      createdAt: new Date(Date.now() - 259200000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Prepare Flashcards for Cognitive Psychology Quiz',
      description: 'Focus on working memory models and retrieval cues.',
      priority: 'Low',
      dueDate: inThreeDays,
      completed: false,
      completedAt: null,
      createdAt: new Date(Date.now() - 20000000).toISOString(),
    },
    {
      id: generateId(),
      title: 'Annotate Ethics Reading Chapter 3',
      description: 'Highlight core arguments for Friday seminar discussion.',
      priority: 'Low',
      dueDate: twoDaysAgo,
      completed: true,
      completedAt: new Date(Date.now() - 172800000).toISOString(),
      createdAt: new Date(Date.now() - 345600000).toISOString(),
    },
  ];
}

export function createSampleStudySessions(): StudySession[] {
  const today = getLocalDateISO();
  const tomorrow = getOffsetDateISO(1);
  const yesterday = getOffsetDateISO(-1);

  return [
    {
      id: generateId(),
      subject: 'Organic Chemistry',
      title: 'Reaction Mechanisms Deep Dive',
      date: today,
      startTime: '14:00',
      durationMinutes: 50,
      notes: 'Focus on SN1 vs SN2 solvent effects before problem set.',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      subject: 'Computer Science',
      title: 'Graph Algorithms Practice',
      date: today,
      startTime: '17:30',
      durationMinutes: 45,
      notes: 'Implement Dijkstra and BFS shortest-path exercises.',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      subject: 'Macroeconomics',
      title: 'Monetary Policy Literature Review',
      date: tomorrow,
      startTime: '10:00',
      durationMinutes: 60,
      notes: 'Collect empirical citations for paper outline.',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      subject: 'Linear Algebra',
      title: 'Eigenvalue Practice Problems',
      date: yesterday,
      startTime: '15:00',
      durationMinutes: 50,
      notes: 'Completed sections 5.1 and 5.2.',
      completed: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

export function createSamplePomodoroLogs(): PomodoroLog[] {
  return [
    {
      id: generateId(),
      mode: 'focus',
      durationMinutes: 25,
      completedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: generateId(),
      mode: 'focus',
      durationMinutes: 25,
      completedAt: new Date().toISOString(),
    },
  ];
}
