import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { API_URL, TOKEN_KEY } from '../config';

export type UserTier = 'free' | 'member' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  tier: UserTier;
  avatar: string;
  joinedAt: string;
  currentPhase: number;
  notes: string | null;
  upgradeRequestedAt: string | null;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  upgrade: () => Promise<{ ok: boolean; message?: string; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapApiUser(u: Record<string, unknown>): User {
  return {
    id: u.id as number,
    name: u.name as string,
    email: u.email as string,
    tier: u.tier as UserTier,
    avatar: u.avatar as string,
    joinedAt: (u.joined_at as string ?? '').split(' ')[0],
    currentPhase: (u.phase as number) ?? 1,
    notes: (u.notes as string | null) ?? null,
    upgradeRequestedAt: (u.upgrade_requested_at as string | null) ?? null,
  };
}

async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((opts.headers ?? {}) as Record<string, string>),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Erro desconhecido');
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setIsLoading(false); return; }
    apiFetch('/auth/me')
      .then(data => setUser(mapApiUser(data.user)))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      setUser(mapApiUser(data.user));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      setUser(mapApiUser(data.user));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const upgrade = async () => {
    if (!user) return { ok: false, error: 'Usuária não autenticada' };
    try {
      const data = await apiFetch('/auth/upgrade-request', { method: 'POST' });
      setUser(mapApiUser(data.user));
      return { ok: true, message: data.message as string | undefined };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, upgrade }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
