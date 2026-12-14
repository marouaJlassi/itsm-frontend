import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { User } from '../types';

interface AuthCtx { user: User | null; loading: boolean; login(e: string, p: string): Promise<void>; logout(): void; }
const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const loadMe = async () => {
  const { data } = await api.get('/users/me');
  setUser(data);
};

// initial load: errors here are fine to swallow
const [loading, setLoading] = useState(() => !!localStorage.getItem('token'));

useEffect(() => {
  if (!localStorage.getItem('token')) return;
  loadMe()
    .catch(() => { localStorage.removeItem('token'); setUser(null); })
    .finally(() => setLoading(false));
}, []);

const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password });
  const token = data.access_token ?? data.accessToken ?? data.token;
  if (!token) throw new Error('No token in login response: ' + JSON.stringify(data));
  localStorage.setItem('token', token);
  await loadMe(); // if this fails, Login.tsx now shows an error
};
  const logout = () => { localStorage.removeItem('token'); setUser(null); }; // JWT is stateless

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}