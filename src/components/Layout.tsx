import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Avatar, Icon } from './ui';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const cls = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-logo"><Icon name="tickets" /></div>ITSM Desk</div>
        <nav>
          <div className="nav-label">Workspace</div>
          <NavLink to="/" end className={cls}><Icon name="dashboard" />Dashboard</NavLink>
          <NavLink to="/tickets" className={cls}><Icon name="tickets" />Tickets</NavLink>
          {user?.role === 'ADMIN' && (
            <>
              <div className="nav-label">Administration</div>
              <NavLink to="/users" className={cls}><Icon name="users" />Users</NavLink>
              <NavLink to="/categories" className={cls}><Icon name="tag" />Categories</NavLink>
            </>
          )}
        </nav>
        <div className="sidebar-foot">
          <Avatar name={user?.name} />
          <div className="user-meta"><strong>{user?.name}</strong><span>{user?.role}</span></div>
          <button className="icon-btn" onClick={handleLogout} title="Log out" aria-label="Log out"><Icon name="logout" /></button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
