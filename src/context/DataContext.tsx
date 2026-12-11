import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PomodoroLog,
  PomodoroMode,
  PomodoroTimerState,
  StudySession,
  Task,
  TaskPriority,
} from '../types';
import {
  createSamplePomodoroLogs,
  createSampleStudySessions,
  createSampleTasks,
  generateId,
  getLocalDateISO,
  getReadNotificationIds,
  getUserPomodoroLogs,
  getUserStudySessions,
  getUserTasks,
  getUserTimerState,
  POMODORO_DURATIONS,
  saveReadNotificationIds,
  saveUserPomodoroLogs,
  saveUserStudySessions,
  saveUserTasks,
  saveUserTimerState,
} from '../utils/storage';
import { playCompletionChime } from '../utils/sound';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export interface AppNotification {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  unread: boolean;
}

interface DataContextValue {
  tasks: Task[];
  studySessions: StudySession[];
  pomodoroLogs: PomodoroLog[];
  timerState: PomodoroTimerState;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  addTask: (input: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string;
  }) => void;
  updateTask: (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate' | 'completed'>>
  ) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  addStudySession: (input: {
    subject: string;
    title: string;
    date: string;
    startTime: string;
    durationMinutes: number;
    notes: string;
  }) => void;
  toggleStudySessionComplete: (id: string) => void;
  deleteStudySession: (id: string) => void;
  loadSampleData: () => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  switchTimerMode: (mode: PomodoroMode) => void;
  toggleTimerSound: () => void;
  dismissTimerBanner: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

const DEFAULT_TIMER: PomodoroTimerState = {
  mode: 'focus',
  isRunning: false,
  endTimestamp: null,
  remainingSeconds: POMODORO_DURATIONS.focus,
  soundEnabled: true,
  lastCompletedAt: null,
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [pomodoroLogs, setPomodoroLogs] = useState<PomodoroLog[]>([]);
  const [timerState, setTimerState] = useState<PomodoroTimerState>(DEFAULT_TIMER);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);

  // Load user-specific data whenever user changes
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setStudySessions([]);
      setPomodoroLogs([]);
      setTimerState(DEFAULT_TIMER);
      setReadNotifIds([]);
      return;
    }

    setTasks(getUserTasks(user.id));
    setStudySessions(getUserStudySessions(user.id));
    setPomodoroLogs(getUserPomodoroLogs(user.id));
    setReadNotifIds(getReadNotificationIds(user.id));

    const savedTimer = getUserTimerState(user.id);
    if (savedTimer.isRunning && savedTimer.endTimestamp) {
      const remaining = Math.max(0, Math.ceil((savedTimer.endTimestamp - Date.now()) / 1000));
      if (remaining === 0) {
        // Finished while away
        const finishedState: PomodoroTimerState = {
          ...savedTimer,
          isRunning: false,
          endTimestamp: null,
          remainingSeconds: POMODORO_DURATIONS[savedTimer.mode],
          lastCompletedAt: Date.now(),
        };
        setTimerState(finishedState);
        saveUserTimerState(user.id, finishedState);
      } else {
        setTimerState({ ...savedTimer, remainingSeconds: remaining });
      }
    } else {
      setTimerState(savedTimer);
    }
  }, [user]);

  // Persist timer state changes
  const updateAndSaveTimer = useCallback(
    (updater: (prev: PomodoroTimerState) => PomodoroTimerState) => {
      setTimerState((prev) => {
        const next = updater(prev);
        if (user) {
          saveUserTimerState(user.id, next);
        }
        return next;
      });
    },
    [user]
  );

  // Timestamp-accurate countdown tick + visibilitychange sync
  useEffect(() => {
    if (!user || !timerState.isRunning || !timerState.endTimestamp) return;

    const syncRemaining = () => {
      const endTs = timerState.endTimestamp;
      if (!endTs) return;
      const remaining = Math.max(0, Math.ceil((endTs - Date.now()) / 1000));

      if (remaining <= 0) {
        const finishedMode = timerState.mode;
        const durationMins = Math.round(POMODORO_DURATIONS[finishedMode] / 60);

        if (timerState.soundEnabled) {
          playCompletionChime();
        }

        const newLog: PomodoroLog = {
          id: generateId(),
          mode: finishedMode,
          durationMinutes: durationMins,
          completedAt: new Date().toISOString(),
        };

        setPomodoroLogs((prevLogs) => {
          const nextLogs = [newLog, ...prevLogs];
          saveUserPomodoroLogs(user.id, nextLogs);
          return nextLogs;
        });

        updateAndSaveTimer((prev) => ({
          ...prev,
          isRunning: false,
          endTimestamp: null,
          remainingSeconds: 0,
          lastCompletedAt: Date.now(),
        }));

        const label =
          finishedMode === 'focus'
            ? 'Focus session complete! Time for a short break.'
            : 'Break finished! Ready for your next focus block.';
        showToast(label, 'success');
      } else {
        setTimerState((prev) =>
          prev.remainingSeconds === remaining ? prev : { ...prev, remainingSeconds: remaining }
        );
      }
    };

    syncRemaining();
    const interval = window.setInterval(syncRemaining, 250);
    document.addEventListener('visibilitychange', syncRemaining);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncRemaining);
    };
  }, [
    user,
    timerState.isRunning,
    timerState.endTimestamp,
    timerState.mode,
    timerState.soundEnabled,
    updateAndSaveTimer,
    showToast,
  ]);

  // --- Task Mutations ---
  const addTask = useCallback(
    (input: { title: string; description: string; priority: TaskPriority; dueDate: string }) => {
      if (!user) return;
      const newTask: Task = {
        id: generateId(),
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        dueDate: input.dueDate,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => {
        const next = [newTask, ...prev];
        saveUserTasks(user.id, next);
        return next;
      });
    },
    [user]
  );

  const updateTask = useCallback(
    (
      id: string,
      updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate' | 'completed'>>
    ) => {
      if (!user) return;
      setTasks((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t;
          const nextCompleted = updates.completed ?? t.completed;
          return {
            ...t,
            ...updates,
            title: updates.title !== undefined ? updates.title.trim() : t.title,
            description:
              updates.description !== undefined ? updates.description.trim() : t.description,
            completedAt:
              updates.completed !== undefined
                ? nextCompleted
                  ? new Date().toISOString()
                  : null
                : t.completedAt,
          };
        });
        saveUserTasks(user.id, next);
        return next;
      });
    },
    [user]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      if (!user) return;
      setTasks((prev) => {
        const next = prev.map((t) => {
          if (t.id !== id) return t;
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : null,
          };
        });
        saveUserTasks(user.id, next);
        return next;
      });
    },
    [user]
  );

  const deleteTask = useCallback(
    (id: string) => {
      if (!user) return;
      setTasks((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveUserTasks(user.id, next);
        return next;
      });
    },
    [user]
  );

  // --- Study Session Mutations ---
  const addStudySession = useCallback(
    (input: {
      subject: string;
      title: string;
      date: string;
      startTime: string;
      durationMinutes: number;
      notes: string;
    }) => {
      if (!user) return;
      const newSession: StudySession = {
        id: generateId(),
        subject: input.subject.trim(),
        title: input.title.trim(),
        date: input.date,
        startTime: input.startTime,
        durationMinutes: input.durationMinutes,
        notes: input.notes.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setStudySessions((prev) => {
        const next = [newSession, ...prev];
        saveUserStudySessions(user.id, next);
        return next;
      });
    },
    [user]
  );

  const toggleStudySessionComplete = useCallback(
    (id: string) => {
      if (!user) return;
      setStudySessions((prev) => {
        const next = prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s));
        saveUserStudySessions(user.id, next);
        return next;
      });
    },
    [user]
  );

  const deleteStudySession = useCallback(
    (id: string) => {
      if (!user) return;
      setStudySessions((prev) => {
        const next = prev.filter((s) => s.id !== id);
        saveUserStudySessions(user.id, next);
        return next;
      });
    },
    [user]
  );

  // --- Sample Data Loader ---
  const loadSampleData = useCallback(() => {
    if (!user) return;
    const sampleTasks = createSampleTasks();
    const sampleSessions = createSampleStudySessions();
    const sampleLogs = createSamplePomodoroLogs();

    setTasks(sampleTasks);
    setStudySessions(sampleSessions);
    setPomodoroLogs(sampleLogs);

    saveUserTasks(user.id, sampleTasks);
    saveUserStudySessions(user.id, sampleSessions);
    saveUserPomodoroLogs(user.id, sampleLogs);
    showToast('Sample student study plan loaded!', 'success');
  }, [user, showToast]);

  // --- Timer Actions ---
  const startTimer = useCallback(() => {
    updateAndSaveTimer((prev) => {
      const baseSeconds =
        prev.remainingSeconds > 0 ? prev.remainingSeconds : POMODORO_DURATIONS[prev.mode];
      return {
        ...prev,
        isRunning: true,
        remainingSeconds: baseSeconds,
        endTimestamp: Date.now() + baseSeconds * 1000,
        lastCompletedAt: null,
      };
    });
  }, [updateAndSaveTimer]);

  const pauseTimer = useCallback(() => {
    updateAndSaveTimer((prev) => {
      if (!prev.isRunning || !prev.endTimestamp) return prev;
      const remaining = Math.max(0, Math.ceil((prev.endTimestamp - Date.now()) / 1000));
      return {
        ...prev,
        isRunning: false,
        endTimestamp: null,
        remainingSeconds: remaining,
      };
    });
  }, [updateAndSaveTimer]);

  const resetTimer = useCallback(() => {
    updateAndSaveTimer((prev) => ({
      ...prev,
      isRunning: false,
      endTimestamp: null,
      remainingSeconds: POMODORO_DURATIONS[prev.mode],
      lastCompletedAt: null,
    }));
  }, [updateAndSaveTimer]);

  const switchTimerMode = useCallback(
    (mode: PomodoroMode) => {
      updateAndSaveTimer((prev) => ({
        ...prev,
        mode,
        isRunning: false,
        endTimestamp: null,
        remainingSeconds: POMODORO_DURATIONS[mode],
        lastCompletedAt: null,
      }));
    },
    [updateAndSaveTimer]
  );

  const toggleTimerSound = useCallback(() => {
    updateAndSaveTimer((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, [updateAndSaveTimer]);

  const dismissTimerBanner = useCallback(() => {
    updateAndSaveTimer((prev) => ({
      ...prev,
      remainingSeconds:
        prev.remainingSeconds === 0 ? POMODORO_DURATIONS[prev.mode] : prev.remainingSeconds,
      lastCompletedAt: null,
    }));
  }, [updateAndSaveTimer]);

  // --- Derived Real Notifications ---
  const notifications = useMemo<AppNotification[]>(() => {
    const today = getLocalDateISO();
    const list: AppNotification[] = [];

    tasks
      .filter((t) => !t.completed && t.dueDate && t.dueDate < today)
      .forEach((t) => {
        const id = `overdue-${t.id}`;
        list.push({
          id,
          title: `Overdue task: ${t.title}`,
          subtitle: `Was due ${t.dueDate} · ${t.priority} priority`,
          route: '/dashboard/tasks',
          unread: !readNotifIds.includes(id),
        });
      });

    tasks
      .filter((t) => !t.completed && t.dueDate === today)
      .forEach((t) => {
        const id = `due-today-${t.id}`;
        list.push({
          id,
          title: `Due today: ${t.title}`,
          subtitle: `${t.priority} priority`,
          route: '/dashboard/tasks',
          unread: !readNotifIds.includes(id),
        });
      });

    studySessions
      .filter((s) => !s.completed && s.date === today)
      .forEach((s) => {
        const id = `session-today-${s.id}`;
        list.push({
          id,
          title: `Study session today: ${s.subject}`,
          subtitle: `${s.title} at ${s.startTime} (${s.durationMinutes}m)`,
          route: '/dashboard/planner',
          unread: !readNotifIds.includes(id),
        });
      });

    return list.slice(0, 8);
  }, [tasks, studySessions, readNotifIds]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!user) return;
    const allIds = notifications.map((n) => n.id);
    const merged = Array.from(new Set([...readNotifIds, ...allIds]));
    setReadNotifIds(merged);
    saveReadNotificationIds(user.id, merged);
  }, [user, notifications, readNotifIds]);

  return (
    <DataContext.Provider
      value={{
        tasks,
        studySessions,
        pomodoroLogs,
        timerState,
        notifications,
        unreadNotificationCount,
        markAllNotificationsRead,
        addTask,
        updateTask,
        toggleTaskComplete,
        deleteTask,
        addStudySession,
        toggleStudySessionComplete,
        deleteStudySession,
        loadSampleData,
        startTimer,
        pauseTimer,
        resetTimer,
        switchTimerMode,
        toggleTimerSound,
        dismissTimerBanner,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
