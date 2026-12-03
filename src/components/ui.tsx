import type { ReactNode } from 'react';

export const label = (s: string) => s.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export const Badge = ({ value }: { value: string }) => <span className={`badge b-${value}`}>{label(value)}</span>;

export const initials = (name?: string) =>
  (name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

export const Avatar = ({ name }: { name?: string }) => <div className="avatar">{initials(name)}</div>;

export const Spinner = () => <div className="spinner" role="status" aria-label="Loading" />;

export const ErrorState = ({ message = 'Something went wrong.' }: { message?: string }) => (
  <div className="card empty"><h3>Oops</h3><p>{message}</p></div>
);

export const EmptyState = ({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) => (
  <div className="empty"><h3>{title}</h3>{hint && <p>{hint}</p>}{action && <div style={{ marginTop: 14 }}>{action}</div>}</div>
);

export const PageHead = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) => (
  <div className="page-head">
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    {action}
  </div>
);

export const errMsg = (err: any) => {
  const m = err?.response?.data?.message;
  return Array.isArray(m) ? m.join(', ') : m ?? err?.message ?? 'Something went wrong.';
};

type IconName = 'dashboard' | 'tickets' | 'users' | 'tag' | 'logout' | 'plus' | 'back' | 'open' | 'clock' | 'check' | 'archive';
const paths: Record<IconName, string> = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  tickets: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM13 5v14',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  plus: 'M12 5v14M5 12h14',
  back: 'M19 12H5M12 19l-7-7 7-7',
  open: 'M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  clock: 'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  check: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3',
  archive: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4',
};
export const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={paths[name]} />
  </svg>
);
