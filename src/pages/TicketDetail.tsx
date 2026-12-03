import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getTicket, getComments, addComment, updateTicket, deleteTicket } from '../api/tickets';
import { api } from '../api/client';
import { toList } from '../api/list';
import { useAuth } from '../auth/AuthContext';
import { Avatar, Badge, ErrorState, Icon, Spinner } from '../components/ui';
import type { Ticket, Comment, User } from '../types';

export default function TicketDetail() {
  const id = Number(useParams().id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [text, setText] = useState('');

  const isAdmin = user?.role === 'ADMIN';
  const canManage = user?.role === 'TECHNICIAN' || isAdmin;

  const { data: ticket, isLoading, error } = useQuery<Ticket>({ queryKey: ['ticket', id], queryFn: () => getTicket(id) });
  const { data: comments } = useQuery<Comment[]>({ queryKey: ['comments', id], queryFn: () => getComments(id) });
  // only admins can list users; used for the assignee picker
  const { data: staff } = useQuery<User[]>({
    queryKey: ['users'], enabled: isAdmin,
    queryFn: () => api.get('/users').then((r) => toList(r.data)),
  });

  const refresh = () => { qc.invalidateQueries({ queryKey: ['ticket', id] }); qc.invalidateQueries({ queryKey: ['tickets'] }); };
  const commentMut = useMutation({
    mutationFn: () => addComment(id, text),
    onSuccess: () => { setText(''); qc.invalidateQueries({ queryKey: ['comments', id] }); },
  });
  const patchMut = useMutation({ mutationFn: (d: object) => updateTicket(id, d), onSuccess: refresh });
  const deleteMut = useMutation({
    mutationFn: () => deleteTicket(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tickets'] }); navigate('/tickets'); },
  });

  if (isLoading) return <Spinner />;
  if (error || !ticket) return <ErrorState message="Ticket not found." />;

  return (
    <>
      <Link to="/tickets" className="back"><Icon name="back" size={16} />Back to tickets</Link>
      <div className="page-head">
        <div>
          <p className="id">Ticket #{ticket.id}</p>
          <h1>{ticket.title}</h1>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}><Badge value={ticket.status} /><Badge value={ticket.priority} /></div>
        </div>
        {isAdmin && (
          <button className="btn btn-danger" disabled={deleteMut.isPending}
            onClick={() => confirm('Delete this ticket permanently?') && deleteMut.mutate()}>Delete</button>
        )}
      </div>

      <div className="detail">
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card card-pad">
            <h3 style={{ marginBottom: 10 }}>Description</h3>
            <p className="prose">{ticket.description}</p>
          </div>

          <div className="card">
            <div className="card-head"><h2>Comments ({comments?.length ?? 0})</h2></div>
            {comments?.length === 0 && <div className="empty" style={{ padding: 28 }}>No comments yet.</div>}
            {comments?.map((c) => (
              <div className="comment" key={c.id}>
                <Avatar name={c.author?.name} />
                <div>
                  <div className="comment-head"><strong>{c.author?.name}</strong><small>{new Date(c.createdAt).toLocaleString()}</small></div>
                  <p className="prose">{c.content}</p>
                </div>
              </div>
            ))}
            <div style={{ padding: 22, borderTop: '1px solid var(--border)', display: 'grid', gap: 10 }}>
              <textarea placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
              <div><button className="btn" disabled={!text.trim() || commentMut.isPending} onClick={() => commentMut.mutate()}>Add comment</button></div>
            </div>
          </div>
        </div>

        <aside className="card card-pad">
          <dl className="meta-list">
            <div><dt>Status</dt><dd>
              {canManage ? (
                <select value={ticket.status} onChange={(e) => patchMut.mutate({ status: e.target.value })}>
                  {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              ) : <Badge value={ticket.status} />}
            </dd></div>
            {isAdmin && (
              <>
                <div><dt>Priority</dt><dd>
                  <select value={ticket.priority} onChange={(e) => patchMut.mutate({ priority: e.target.value })}>
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p}>{p}</option>)}
                  </select></dd></div>
                <div><dt>Assignee</dt><dd>
                  <select value={ticket.assignee?.id ?? ''} onChange={(e) => patchMut.mutate({ assigneeId: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">Unassigned</option>
                    {staff?.filter((u) => u.role !== 'USER').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select></dd></div>
              </>
            )}
            {!isAdmin && <div><dt>Assignee</dt><dd>{ticket.assignee?.name ?? 'Unassigned'}</dd></div>}
            <div><dt>Requester</dt><dd>{ticket.author?.name ?? '—'}</dd></div>
            <div><dt>Category</dt><dd>{ticket.category?.name ?? '—'}</dd></div>
            <div><dt>Created</dt><dd>{new Date(ticket.createdAt).toLocaleString()}</dd></div>
            <div><dt>Updated</dt><dd>{new Date(ticket.updatedAt).toLocaleString()}</dd></div>
            {ticket.resolvedAt && <div><dt>Resolved</dt><dd>{new Date(ticket.resolvedAt).toLocaleString()}</dd></div>}
          </dl>
        </aside>
      </div>
    </>
  );
}
