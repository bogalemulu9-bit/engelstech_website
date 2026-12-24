import { useEffect, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import logoWhite from '../assets/logo-white.png';
import { Icon } from '../components/Icon';
import { useAuth } from './auth';
import type { Role } from '../lib/types';
import '../styles/admin.css';

type Item = [to: string, label: string, roles: Role[]];

const MAIN: Item[] = [
  ['/admin', 'Dashboard', []],
  ['/admin/leads', 'Leads and requests', ['GENERAL_MANAGER', 'SALES_MANAGER', 'SUPPORT_MANAGER', 'SUPPORT_AGENT']],
  ['/admin/content/products', 'Products', ['PRODUCT_MANAGER', 'CONTENT_EDITOR', 'GENERAL_MANAGER']],
  ['/admin/content/projects', 'Portfolio projects', ['CONTENT_EDITOR', 'PRODUCT_MANAGER', 'GENERAL_MANAGER']],
  ['/admin/content/services', 'Services', ['CONTENT_EDITOR', 'GENERAL_MANAGER']],
  ['/admin/content/industries', 'Industries', ['CONTENT_EDITOR', 'GENERAL_MANAGER']],
  ['/admin/content/ideas', 'Innovation Lab', ['CONTENT_EDITOR', 'PRODUCT_MANAGER', 'GENERAL_MANAGER']],
  ['/admin/content/articles', 'Insights articles', ['SOCIAL_MEDIA_MANAGER', 'CONTENT_EDITOR', 'GENERAL_MANAGER']],
];
const SYSTEM: Item[] = [
  ['/admin/settings', 'Website settings', ['GENERAL_MANAGER', 'SUPER_ADMIN']],
  ['/admin/users', 'Users and roles', ['SUPER_ADMIN']],
  ['/admin/integrations', 'Integrations', ['SUPER_ADMIN']],
  ['/admin/audit', 'Audit log', ['GENERAL_MANAGER']],
  ['/admin/account', 'My account', []],
];

export function AdminLayout() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);

  const show = (roles: Role[]) => roles.length === 0 || can(...roles);
  const link = ([to, label]: Item) => (
    <NavLink key={to} to={to} end={to === '/admin'}>{label}</NavLink>
  );

  return (
    <div className="adm">
      <aside className={`adm-side${open ? ' open' : ''}`}>
        <img src={logoWhite} alt="EngelsTech" />
        <p className="label" style={{ marginTop: 6, color: 'var(--blue-light)' }}>Command Center</p>
        {MAIN.filter(([, , r]) => show(r)).map(link)}
        <p className="label">System</p>
        {SYSTEM.filter(([, , r]) => show(r)).map(link)}
        <a href="/" style={{ marginTop: 'auto' }}>← View website</a>
      </aside>
      <div className="adm-main">
        <div className="adm-top">
          <button className="btn btn-outline btn-sm adm-menu" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <Icon name="menu" size={18} /> Menu
          </button>
          <div />
          <div className="adm-user">
            <span>{user?.name}</span>
            <span className="pub pub-DRAFT">{user?.roles.map((r) => r.replace(/_/g, ' ').toLowerCase()).join(', ')}</span>
            <button className="btn btn-outline btn-sm" onClick={async () => { await logout(); navigate('/admin/login'); }}>Sign out</button>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate(location.state?.from ?? '/admin', { replace: true });
  }, [user, navigate, location.state]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card form" onSubmit={submit}>
        <div style={{ background: 'var(--navy)', padding: '12px 14px', borderRadius: 12, justifySelf: 'start' }}><img src={logoWhite} alt="EngelsTech" style={{ height: 30, width: 'auto' }} /></div>
        <h1 style={{ margin: '8px 0 0', fontSize: 24 }}>Command Center</h1>
        <p style={{ margin: 0, color: 'var(--muted)' }}>Sign in with your EngelsTech staff account.</p>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {error && <div className="notice err" role="alert">{error}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a href="/" style={{ fontSize: 14 }}>← Back to the website</a>
      </form>
    </div>
  );
}
