import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShieldAlert, Users, LogOut, X, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// "roles" limits who sees the link (role-based UI)
const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/incidents', label: 'Incidents', icon: ShieldAlert },
  { to: '/team', label: 'Team', icon: Users, roles: ['admin'] },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sb-top">
        <div className="logo">
          <span className="logo-mark"><Zap size={18} /></span>
          <div>
            <strong>IncidentDesk</strong>
            <small>Track · Manage · Resolve</small>
          </div>
        </div>
        <button className="icon-btn sb-close" onClick={onClose} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>

      <nav className="sb-nav">
        {links
          .filter((l) => !l.roles || l.roles.includes(user.role))
          .map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) => `sb-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
      </nav>

      <div className="sb-user">
        <div className="avatar">{user.name[0].toUpperCase()}</div>
        <div className="sb-user-info">
          <strong>{user.name}</strong>
          <small>{user.role}</small>
        </div>
        <button className="icon-btn" onClick={logout} title="Logout" aria-label="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}