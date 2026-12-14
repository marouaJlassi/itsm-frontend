import { useState, type FormEvent } from 'react';import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { toList } from '../api/list';
import { createTicket } from '../api/tickets';
import { errMsg, Icon, PageHead } from '../components/ui';
import type { Category, TicketPriority } from '../types';

export default function TicketCreate() {
  const navigate = useNavigate();
  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => toList(r.data)),
  });
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const ticket = await createTicket({ title, description, priority, ...(categoryId && { categoryId: Number(categoryId) }) });
      navigate(`/tickets/${ticket.id}`);
    } catch (err: any) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <>
      <Link to="/tickets" className="back"><Icon name="back" size={16} />Back to tickets</Link>
      <PageHead title="New ticket" subtitle="Describe the issue and we'll get on it" />
      <form onSubmit={onSubmit} className="card card-pad form" style={{ maxWidth: 640 }}>
        <div className="field"><label>Title</label>
          <input placeholder="Short summary of the problem" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
        <div className="field"><label>Description</label>
          <textarea placeholder="What happened? What did you expect?" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} required /></div>
        <div className="form-row">
          <div className="field"><label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p}>{p}</option>)}
            </select></div>
          <div className="field"><label>Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">No category</option>
              {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
        </div>
        {error && <div className="alert">{error}</div>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create ticket'}</button>
          <Link to="/tickets" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </>
  );
}
