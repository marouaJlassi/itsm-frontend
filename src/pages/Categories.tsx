import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { toList } from '../api/list';
import { EmptyState, ErrorState, errMsg, PageHead, Spinner } from '../components/ui';
import type { Category } from '../types';

export default function Categories() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery<Category[]>({ queryKey: ['categories'], queryFn: () => api.get('/categories').then((r) => toList(r.data)) });
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [msg, setMsg] = useState('');
  const done = () => { setMsg(''); qc.invalidateQueries({ queryKey: ['categories'] }); };
  const fail = (e: any) => setMsg(errMsg(e));

  const create = useMutation({ mutationFn: () => api.post('/categories', { name }), onSuccess: () => { setName(''); done(); }, onError: fail });
  const rename = useMutation({ mutationFn: (c: Category) => api.patch(`/categories/${c.id}`, { name: c.name }), onSuccess: () => { setEditing(null); done(); }, onError: fail });
  const remove = useMutation({ mutationFn: (id: number) => api.delete(`/categories/${id}`), onSuccess: done, onError: fail });

  const onSubmit = (e: FormEvent) => { e.preventDefault(); create.mutate(); };

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message="Could not load categories." />;

  return (
    <>
      <PageHead title="Categories" subtitle="Organise tickets by type" />
      <div className="card" style={{ maxWidth: 720 }}>
        <form className="inline-form" onSubmit={onSubmit}>
          <input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="btn" disabled={create.isPending}>Add category</button>
        </form>
        {msg && <div className="alert" style={{ margin: '14px 22px 0' }}>{msg}</div>}
        {!data?.length ? <EmptyState title="No categories yet" hint="Add your first one above." /> : (
          <table>
            <thead><tr><th>Name</th><th></th></tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id}>
                  <td>
                    {editing?.id === c.id
                      ? <input autoFocus value={editing.name} onChange={(e) => setEditing({ id: c.id, name: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && rename.mutate({ id: c.id, name: editing.name })} />
                      : <strong style={{ color: 'var(--text-h)' }}>{c.name}</strong>}
                  </td>
                  <td className="actions">
                    {editing?.id === c.id ? (
                      <>
                        <button className="btn btn-sm" onClick={() => rename.mutate({ id: c.id, name: editing.name })}>Save</button>{' '}
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(c)}>Rename</button>{' '}
                        <button className="btn btn-danger btn-sm" onClick={() => confirm(`Delete "${c.name}"?`) && remove.mutate(c.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
