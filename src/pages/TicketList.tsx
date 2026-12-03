import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getTickets } from '../api/tickets';
import { Badge, EmptyState, ErrorState, Icon, PageHead, Spinner } from '../components/ui';
import type { Ticket } from '../types';

export default function TicketList() {
  const { data, isLoading, error } = useQuery<Ticket[]>({ queryKey: ['tickets'], queryFn: getTickets });
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message="Could not load tickets." />;

  const rows = (data ?? []).filter((t) =>
    (!status || t.status === status) &&
    (!priority || t.priority === priority) &&
    (!q || `${t.id} ${t.title}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <PageHead title="Tickets" subtitle="Track and manage support requests"
        action={<Link to="/tickets/new" className="btn"><Icon name="plus" />New ticket</Link>} />

      <div className="toolbar">
        <input placeholder="Search by title or #id…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <EmptyState title="No tickets found" hint="Try changing your filters or create a new ticket." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Created</th></tr></thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td className="id">#{t.id}</td>
                    <td className="title"><Link to={`/tickets/${t.id}`}>{t.title}</Link></td>
                    <td>{t.category?.name ?? '—'}</td>
                    <td><Badge value={t.status} /></td>
                    <td><Badge value={t.priority} /></td>
                    <td>{t.assignee?.name ?? <span style={{ color: 'var(--muted)' }}>Unassigned</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
