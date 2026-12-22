import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { api } from '../api/client';
import { User, Role, Settings } from '../types';

interface AuthState {
  user: User | null;
  role: Role | null;
  settings: Settings | null;
  lockMinutes: number;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  unlock: (password: string) => Promise<void>;
  checkAuth: () => Promise<void>;
  setup: (username: string, password: string) => Promise<void>;
  isSetupNeeded: () => Promise<boolean>;
  fetchSettings: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [lockMinutes, setLockMinutes] = useState(15);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const res = await api.get<{ username: string; role: string; lockMinutes: number }>('/auth/me');
      setUser({ id: 0, username: res.username, role: res.role as Role, active: true });
      setRole(res.role as Role);
      setLockMinutes(res.lockMinutes);
    } catch {
      setUser(null);
      setRole(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post<{ username: string; role: string }>('/auth/login', { username, password });
    setUser({ id: 0, username: res.username, role: res.role as Role, active: true });
    setRole(res.role as Role);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    setRole(null);
  };

  const unlock = async (password: string) => {
    await api.post('/auth/unlock', { password });
    await checkAuth();
  };

  const setup = async (username: string, password: string) => {
    await api.post('/setup', { username, password });
    await login(username, password);
  };

  const isSetupNeeded = async () => {
    const res = await api.get<{ needed: boolean }>('/setup');
    return res.needed;
  };

  const fetchSettings = async () => {
    try {
      const res = await api.get<Settings>('/settings');
      setSettings(res);
    } catch {
      // Ignore - settings might not be accessible
    }
  };

  useEffect(() => {
    checkAuth();
    fetchSettings();
  }, [checkAuth, fetchSettings]);

  // Listen for session lock
  useEffect(() => {
    const handleLock = () => {
      setUser(null);
      setRole(null);
    };
    window.addEventListener('session-locked', handleLock);
    return () => window.removeEventListener('session-locked', handleLock);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        settings,
        lockMinutes,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        unlock,
        checkAuth,
        setup,
        isSetupNeeded,
        fetchSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}