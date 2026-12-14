import { useState, type FormEvent } from 'react';import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { toList } from '../api/list';
import { useAuth } from '../auth/AuthContext';
import { Avatar, EmptyState, ErrorState, errMsg, PageHead, Spinner } from '../components/ui';
import type { Role, User } from '../types';

const roles: Role[] = ['USER', 'TECHNICIAN', 'ADMIN'];

export default function Users() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery<User[]>({ queryKey: ['users'], queryFn: () => api.get('/users').then((r) => toList(r.data)) });
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' as Role });
  const [msg, setMsg] = useState('');
  const done = () => { setMsg(''); qc.invalidateQueries({ queryKey: ['users'] }); };
  const fail = (e: any) => setMsg(errMsg(e));

  const create = useMutation({
    mutationFn: () => api.post('/users', form),
    onSuccess: () => { setForm({ name: '', email: '', password: '', role: 'USER' }); done(); }, onError: fail,
  });
  const setRole = useMutation({ mutationFn: (v: { id: number; role: Role }) => api.patch(`/users/${v.id}`, { role: v.role }), onSuccess: done, onError: fail });
  const remove = useMutation({ mutationFn: (id: number) => api.delete(`/users/${id}`), onSuccess: done, onError: fail });

  const onSubmit = (e: FormEvent) => { e.preventDefault(); create.mutate(); };

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message="Could not load users." />;

  return (
    <>
      <PageHead title="Users" subtitle="Manage accounts and roles" />
      <div className="card">
        <form className="inline-form" onSubmit={onSubmit}>
          <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="Password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} style={{ maxWidth: 160 }}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button className="btn" disabled={create.isPending}>Add user</button>
        </form>
        {msg && <div className="alert" style={{ margin: '14px 22px 0' }}>{msg}</div>}
        {!data?.length ? <EmptyState title="No users" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Role</th><th></th></tr></thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id}>
                    <td><div className="cell-user"><Avatar name={u.name} /><div><strong>{u.name}</strong><span>{u.email}</span></div></div></td>
                    <td>
                      <select value={u.role} disabled={u.id === me?.id} style={{ width: 150 }}
                        onChange={(e) => setRole.mutate({ id: u.id, role: e.target.value as Role })}>
                        {roles.map((r) => <option key={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="actions">
                      <button className="btn btn-danger btn-sm" disabled={u.id === me?.id}
                        onClick={() => confirm(`Delete ${u.name}?`) && remove.mutate(u.id)}>Delete</button>
                    </td>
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
