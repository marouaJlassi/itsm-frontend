import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getTickets } from '../api/tickets';
import { useAuth } from '../auth/AuthContext';
import { Badge, ErrorState, Icon, PageHead, Spinner } from '../components/ui';
import type { Ticket, TicketPriority, TicketStatus } from '../types';

const statuses: { key: TicketStatus; label: string; icon: any; color: string }[] = [
  { key: 'OPEN', label: 'Open', icon: 'open', color: 'open' },
  { key: 'IN_PROGRESS', label: 'In progress', icon: 'clock', color: 'progress' },
  { key: 'RESOLVED', label: 'Resolved', icon: 'check', color: 'resolved' },
  { key: 'CLOSED', label: 'Closed', icon: 'archive', color: 'closed' },
];
const priorities: { key: TicketPriority; color: string }[] = [
  { key: 'CRITICAL', color: 'critical' }, { key: 'HIGH', color: 'high' },
  { key: 'MEDIUM', color: 'medium' }, { key: 'LOW', color: 'low' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery<Ticket[]>({ queryKey: ['tickets'], queryFn: getTickets });

  if (isLoading) return <Spinner />;
  if (error || !data) return <ErrorState message="Could not load dashboard data." />;

  const count = (fn: (t: Ticket) => boolean) => data.filter(fn).length;
  const recent = [...data].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);

  return (
    <>
      <PageHead
        title={`Hello, ${user?.name?.split(' ')[0] ?? 'there'} 👋`}
        subtitle={`${data.length} ticket${data.length === 1 ? '' : 's'} in total`}
        action={<Link to="/tickets/new" className="btn"><Icon name="plus" />New ticket</Link>}
      />

      <div className="grid-stats">
        {statuses.map((s) => (
          <div key={s.key} className="card stat">
            <div className="stat-icon" style={{ background: `var(--c-${s.color}-bg)`, color: `var(--c-${s.color})` }}><Icon name={s.icon} /></div>
            <div className="stat-value">{count((t) => t.status === s.key)}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-head"><h2>Recent tickets</h2><Link to="/tickets">View all →</Link></div>
          <div className="table-wrap">
            <table>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id}>
                    <td className="title"><Link to={`/tickets/${t.id}`}>{t.title}</Link></td>
                    <td><Badge value={t.status} /></td>
                    <td><Badge value={t.priority} /></td>
                  </tr>
                ))}
                {!recent.length && <tr><td style={{ textAlign: 'center', color: 'var(--muted)' }}>No tickets yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad">
          <h2 style={{ marginBottom: 18 }}>By priority</h2>
          {priorities.map((p) => {
            const n = count((t) => t.priority === p.key);
            return (
              <div className="bar-row" key={p.key}>
                <span>{p.key[0] + p.key.slice(1).toLowerCase()}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${data.length ? (n / data.length) * 100 : 0}%`, background: `var(--c-${p.color})` }} /></div>
                <b style={{ color: 'var(--text-h)' }}>{n}</b>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
