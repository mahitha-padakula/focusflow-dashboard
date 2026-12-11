import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import {
  AVATAR_COLORS,
  createSamplePomodoroLogs,
  createSampleStudySessions,
  createSampleTasks,
  generateId,
  getCurrentSessionUserId,
  getStoredUsers,
  getUserTasks,
  saveStoredUsers,
  saveUserPomodoroLogs,
  saveUserStudySessions,
  saveUserTasks,
  setCurrentSessionUserId,
} from '../utils/storage';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthReady: boolean;
  login: (email: string, password: string) => AuthResult;
  signup: (name: string, email: string, password: string) => AuthResult;
  loginAsDemoStudent: () => void;
  logout: () => void;
  updateProfile: (updates: { name: string; avatarColor?: string }) => AuthResult;
  resetDemoPassword: (email: string, newPassword: string) => AuthResult;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_EMAIL = 'alex.rivera@university.edu';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const sessionUserId = getCurrentSessionUserId();
    if (sessionUserId) {
      const users = getStoredUsers();
      const found = users.find((u) => u.id === sessionUserId) ?? null;
      if (found) {
        setUser(found);
      } else {
        setCurrentSessionUserId(null);
      }
    }
    setIsAuthReady(true);
  }, []);

  const login = useCallback((email: string, password: string): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found) {
      return { ok: false, error: 'No account found with that email address.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setCurrentSessionUserId(found.id);
    setUser(found);
    return { ok: true };
  }, []);

  const signup = useCallback((name: string, email: string, password: string): AuthResult => {
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      return { ok: false, error: 'Full name is required.' };
    }

    const users = getStoredUsers();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: generateId(),
      name: trimmedName,
      email: normalizedEmail,
      password,
      avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
      createdAt: new Date().toISOString(),
    };

    saveStoredUsers([...users, newUser]);
    setCurrentSessionUserId(newUser.id);
    setUser(newUser);
    return { ok: true };
  }, []);

  const loginAsDemoStudent = useCallback(() => {
    const users = getStoredUsers();
    let demoUser = users.find((u) => u.email === DEMO_EMAIL);

    if (!demoUser) {
      demoUser = {
        id: 'demo-student-alex',
        name: 'Alex Rivera',
        email: DEMO_EMAIL,
        password: 'Password123',
        avatarColor: '#635BFF',
        createdAt: new Date().toISOString(),
      };
      saveStoredUsers([...users, demoUser]);
    }

    if (getUserTasks(demoUser.id).length === 0) {
      saveUserTasks(demoUser.id, createSampleTasks());
      saveUserStudySessions(demoUser.id, createSampleStudySessions());
      saveUserPomodoroLogs(demoUser.id, createSamplePomodoroLogs());
    }

    setCurrentSessionUserId(demoUser.id);
    setUser(demoUser);
  }, []);

  const logout = useCallback(() => {
    setCurrentSessionUserId(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates: { name: string; avatarColor?: string }): AuthResult => {
      if (!user) return { ok: false, error: 'No active session.' };
      const trimmedName = updates.name.trim();
      if (trimmedName.length < 2) {
        return { ok: false, error: 'Display name must be at least 2 characters.' };
      }

      const updatedUser: User = {
        ...user,
        name: trimmedName,
        avatarColor: updates.avatarColor ?? user.avatarColor,
      };

      const users = getStoredUsers();
      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      saveStoredUsers(nextUsers);
      setUser(updatedUser);
      return { ok: true };
    },
    [user]
  );

  const resetDemoPassword = useCallback((email: string, newPassword: string): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
    if (idx === -1) {
      return { ok: false, error: 'No local demo account found for that email.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    const nextUsers = [...users];
    nextUsers[idx] = { ...nextUsers[idx], password: newPassword };
    saveStoredUsers(nextUsers);
    return { ok: true };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthReady,
        login,
        signup,
        loginAsDemoStudent,
        logout,
        updateProfile,
        resetDemoPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
