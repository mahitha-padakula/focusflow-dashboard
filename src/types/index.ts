export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  avatarColor: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subject: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  notes: string;
  completed: boolean;
  createdAt: string;
}

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroLog {
  id: string;
  mode: PomodoroMode;
  durationMinutes: number;
  completedAt: string;
}

export interface PomodoroTimerState {
  mode: PomodoroMode;
  isRunning: boolean;
  endTimestamp: number | null; // Epoch ms when active
  remainingSeconds: number; // Snapshot when paused or idle
  soundEnabled: boolean;
  lastCompletedAt: number | null;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}
