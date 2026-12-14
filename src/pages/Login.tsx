import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Icon } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      const status = err.response?.status;
      if (status === 429) setError('Too many attempts, try again later.');
      else if (status === 401 && !err.config?.url?.includes('/auth/login')) setError('Logged in, but could not load profile.');
      else if (status === 401) setError('Invalid email or password.');
      else setError(err.message ?? 'Unexpected error.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form onSubmit={onSubmit} className="card auth-card form">
        <div>
          <div className="brand-logo" style={{ color: '#fff' }}><Icon name="tickets" size={22} /></div>
          <h1>Welcome back</h1>
          <p className="sub">Sign in to the ITSM help desk.</p>
        </div>
        <div className="field"><label>Email</label>
          <input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></div>
        <div className="field"><label>Password</label>
          <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {error && <div className="alert">{error}</div>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}
