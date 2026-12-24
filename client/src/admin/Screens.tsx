import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, useApi } from '../lib/api';
import { useAuth } from './auth';
import type { Role } from '../lib/types';

const fmt = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ─── Dashboard ───────────────────────────────────────── */

type Dash = {
  newLeads: number; leadsThisWeek: number; products: number; projects: number; subscribers: number;
  pendingApproval: number; aiRepliesThisMonth: number; smsThisMonth: number;
  recentLeads: { id: string; type: string; name: string; subject: string | null; createdAt: string; status: string }[];
};

export function Dashboard() {
  const { data, error } = useApi<Dash>('/admin/dashboard');
  const { user } = useAuth();
  return (
    <>
      <h1 style={{ margin: '0 0 6px', fontSize: 28 }}>Welcome, {user?.name.split(' ')[0]}</h1>
      <p style={{ margin: '0 0 24px', color: 'var(--muted)' }}>What is happening across the website today.</p>
      {error && <p className="notice err">{error}</p>}
      {data && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card"><p>New requests</p><strong>{data.newLeads}</strong></div>
            <div className="kpi-card"><p>Requests this week</p><strong>{data.leadsThisWeek}</strong></div>
            <div className="kpi-card"><p>Waiting for approval</p><strong style={{ color: data.pendingApproval ? '#8A4B00' : undefined }}>{data.pendingApproval}</strong></div>
            <div className="kpi-card"><p>Products / projects</p><strong>{data.products} / {data.projects}</strong></div>
            <div className="kpi-card"><p>Newsletter subscribers</p><strong>{data.subscribers}</strong></div>
            <div className="kpi-card"><p>AI replies / SMS this month</p><strong>{data.aiRepliesThisMonth} / {data.smsThisMonth}</strong></div>
          </div>
          <div className="panel-box" style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Latest requests</h2>
              <Link to="/admin/leads">All requests →</Link>
            </div>
            <div className="table-wrap">
              <table className="table" style={{ marginTop: 10 }}>
                <thead><tr><th>When</th><th>Type</th><th>Name</th><th>About</th><th>Status</th></tr></thead>
                <tbody>
                  {data.recentLeads.map((l) => (
                    <tr key={l.id}><td>{fmt(l.createdAt)}</td><td>{l.type}</td><td><b>{l.name}</b></td><td>{l.subject ?? '—'}</td><td>{l.status}</td></tr>
                  ))}
                  {data.recentLeads.length === 0 && <tr><td colSpan={5}>No requests yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}

/* ─── Leads ───────────────────────────────────────────── */

type Lead = {
  id: string; type: string; status: string; name: string; email: string | null; phone: string | null;
  organization: string | null; subject: string | null; message: string; notes: string | null; source: string | null; createdAt: string;
};

type Paged<T> = { data: T[]; total: number; page: number; limit: number };

export function LeadsScreen() {
  const [status, setStatus] = useState('');
  const { data, error, reload } = useApi<Paged<Lead>>(`/admin/leads${status ? `?status=${status}` : ''}`);
  const [open, setOpen] = useState<string | null>(null);

  async function update(id: string, body: Record<string, unknown>) {
    await api(`/admin/leads/${id}`, { method: 'PUT', body });
    void reload();
  }

  return (
    <>
      <h1 style={{ margin: '0 0 16px', fontSize: 28 }}>Leads and requests</h1>
      <div className="toolbar">
        {['', 'NEW', 'IN_PROGRESS', 'WON', 'CLOSED'].map((s) => (
          <button key={s} className="filter" aria-pressed={status === s} onClick={() => setStatus(s)}>{s ? s.replace('_', ' ').toLowerCase() : 'all'}</button>
        ))}
      </div>
      {error && <p className="notice err">{error}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {data?.data.map((l) => (
          <div className="panel-box" key={l.id}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <b style={{ fontSize: 16 }}>{l.name}</b> {l.organization && <span style={{ color: 'var(--muted)' }}>· {l.organization}</span>}
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{l.type} · {fmt(l.createdAt)} {l.subject && `· ${l.subject}`}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {l.phone && <a className="btn btn-outline btn-sm" href={`tel:${l.phone}`}>Call {l.phone}</a>}
                {l.email && <a className="btn btn-outline btn-sm" href={`mailto:${l.email}`}>Email</a>}
                <label className="sr-only" htmlFor={`st-${l.id}`}>Status</label>
                <select id={`st-${l.id}`} className="select" style={{ width: 'auto', minHeight: 36 }} value={l.status} onChange={(e) => update(l.id, { status: e.target.value })}>
                  {['NEW', 'IN_PROGRESS', 'WON', 'CLOSED'].map((s) => <option key={s} value={s}>{s.replace('_', ' ').toLowerCase()}</option>)}
                </select>
                <button className="btn btn-outline btn-sm" onClick={() => setOpen(open === l.id ? null : l.id)}>{open === l.id ? 'Hide' : 'Open'}</button>
              </div>
            </div>
            {open === l.id && (
              <div style={{ marginTop: 14 }}>
                <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{l.message}</p>
                <NotesBox initial={l.notes ?? ''} onSave={(notes) => update(l.id, { notes })} />
              </div>
            )}
          </div>
        ))}
        {data?.data.length === 0 && <p>No requests here.</p>}
      </div>
    </>
  );
}

function NotesBox({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(initial);
  return (
    <div className="field" style={{ marginTop: 12 }}>
      <label htmlFor="notes">Internal notes</label>
      <textarea id="notes" className="textarea" style={{ minHeight: 80 }} value={v} onChange={(e) => setV(e.target.value)} />
      <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => onSave(v)}>Save notes</button>
    </div>
  );
}

/* ─── Users ───────────────────────────────────────────── */

const ROLES: Role[] = ['SUPER_ADMIN', 'GENERAL_MANAGER', 'PRODUCT_MANAGER', 'CONTENT_EDITOR', 'SOCIAL_MEDIA_MANAGER', 'ACADEMY_MANAGER', 'SALES_MANAGER', 'SUPPORT_MANAGER', 'SUPPORT_AGENT', 'TECHNICAL_TEAM'];
type UserRow = { id: string; name: string; email: string; roles: Role[]; active: boolean; lastLoginAt: string | null };

export function UsersScreen() {
  const { data, error, reload } = useApi<UserRow[]>('/admin/users');
  const [form, setForm] = useState({ name: '', email: '', password: '', roles: ['CONTENT_EDITOR'] as Role[] });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/admin/users', { method: 'POST', body: form });
      setMsg({ ok: true, text: `Account created for ${form.email}. Share the password privately and ask them to change it.` });
      setForm({ name: '', email: '', password: '', roles: ['CONTENT_EDITOR'] });
      void reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }

  async function update(id: string, body: Record<string, unknown>) {
    try {
      await api(`/admin/users/${id}`, { method: 'PUT', body });
      void reload();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const toggleRole = (roles: Role[], r: Role) => (roles.includes(r) ? roles.filter((x) => x !== r) : [...roles, r]);

  return (
    <>
      <h1 style={{ margin: '0 0 16px', fontSize: 28 }}>Users and roles</h1>
      {error && <p className="notice err">{error}</p>}
      <div className="panel-box table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Roles</th><th>Last sign-in</th><th>Active</th></tr></thead>
          <tbody>
            {data?.map((u) => (
              <tr key={u.id}>
                <td><b>{u.name}</b><br /><span style={{ fontSize: 13, color: 'var(--muted)' }}>{u.email}</span></td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {ROLES.map((r) => (
                      <label key={r} className="check" style={{ fontSize: 12, fontWeight: 600 }}>
                        <input type="checkbox" checked={u.roles.includes(r)} onChange={() => update(u.id, { roles: toggleRole(u.roles, r) })} />
                        {r.replace(/_/g, ' ').toLowerCase()}
                      </label>
                    ))}
                  </div>
                </td>
                <td>{u.lastLoginAt ? fmt(u.lastLoginAt) : 'Never'}</td>
                <td><button role="switch" aria-checked={u.active} aria-label={`Account active for ${u.name}`} className="switch" onClick={() => update(u.id, { active: !u.active })}><span /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="panel-box form" style={{ marginTop: 24, maxWidth: 720 }} onSubmit={create}>
        <h2 style={{ margin: 0, fontSize: 18 }}>Add a team member</h2>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="field"><label htmlFor="u-name">Name</label><input id="u-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="field"><label htmlFor="u-email">Email</label><input id="u-email" className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        </div>
        <div className="field"><label htmlFor="u-pw">First password (10+ characters)</label><input id="u-pw" className="input" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={10} autoComplete="new-password" /></div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Roles</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {ROLES.map((r) => (
              <label key={r} className="check"><input type="checkbox" checked={form.roles.includes(r)} onChange={() => setForm({ ...form, roles: toggleRole(form.roles, r) })} /> {r.replace(/_/g, ' ').toLowerCase()}</label>
            ))}
          </div>
        </fieldset>
        {msg && <div className={`notice ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
        <button className="btn btn-primary" style={{ justifySelf: 'start' }}>Create account</button>
      </form>
    </>
  );
}

/* ─── Integrations ────────────────────────────────────── */

type Integ = {
  providers: { ai: string[]; sms: string[]; payments: string[] };
  enabled: Record<string, boolean>;
  configured: Record<string, boolean>;
  order: { ai: string[]; sms: string[] };
  usage: { aiReplies: number; aiLimit: number; sms: number };
  payments: { verified: number; pending: number };
};

const PROVIDER_INFO: Record<string, [string, string]> = {
  openai: ['ChatGPT (OpenAI)', 'OPENAI_API_KEY'],
  anthropic: ['Claude (Anthropic)', 'ANTHROPIC_API_KEY'],
  gemini: ['Gemini (Google)', 'GEMINI_API_KEY'],
  ollama: ['Local AI (Ollama) — internal only', 'OLLAMA_URL'],
  afromessage: ['AfroMessage', 'AFROMESSAGE_TOKEN'],
  smsethiopia: ['SMSEthiopia', 'SMSETHIOPIA_API_URL + SMSETHIOPIA_API_KEY'],
  chapa: ['Chapa (Telebirr, CBE Birr, M-Pesa, cards)', 'CHAPA_SECRET_KEY + CHAPA_WEBHOOK_SECRET'],
  santimpay: ['SantimPay', 'SANTIMPAY_MERCHANT_ID + SANTIMPAY_PRIVATE_KEY'],
};

export function IntegrationsScreen() {
  const { data, error, reload } = useApi<Integ>('/admin/integrations');
  const [results, setResults] = useState<Record<string, { ok: boolean; message: string }>>({});

  async function toggle(id: string, on: boolean) {
    await api(`/admin/integrations/${id}`, { method: 'PUT', body: { enabled: on } });
    void reload();
  }
  async function test(id: string) {
    setResults({ ...results, [id]: { ok: true, message: 'Testing…' } });
    const r = await api<{ ok: boolean; message: string }>(`/admin/integrations/${id}/test`, { method: 'POST' });
    setResults((prev) => ({ ...prev, [id]: r }));
  }

  const group = (title: string, ids: string[], note: string) => (
    <section style={{ marginTop: 28 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{title}</h2>
      <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>{note}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14, marginTop: 14 }}>
        {ids.map((id) => {
          const [name, keys] = PROVIDER_INFO[id];
          const on = !!data?.enabled[id];
          const ok = !!data?.configured[id];
          return (
            <div className="panel-box" key={id} style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                <b>{name}</b>
                <button role="switch" aria-checked={on} aria-label={`Turn ${name} ${on ? 'off' : 'on'}`} className="switch" onClick={() => toggle(id, !on)}><span /></button>
              </div>
              <div>
                <span className={`pub ${ok ? 'pub-PUBLISHED' : 'pub-PENDING_APPROVAL'}`}>{ok ? 'Keys present' : 'Keys missing'}</span>{' '}
                <span className={`pub ${on ? 'pub-PUBLISHED' : 'pub-DRAFT'}`}>{on ? 'On' : 'Off'}</span>
              </div>
              {!ok && <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Add <code>{keys}</code> to server/.env, then restart the API.</p>}
              <button className="btn btn-outline btn-sm" onClick={() => test(id)}>Test connection</button>
              {results[id] && <p className={`notice ${results[id].ok ? 'ok' : 'err'}`} style={{ margin: 0, fontSize: 13 }}>{results[id].message}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <>
      <h1 style={{ margin: '0 0 6px', fontSize: 28 }}>Integrations</h1>
      <p style={{ margin: 0, color: 'var(--muted)' }}>API keys live only in the server's <code>.env</code> file and are never shown here. Every change is written to the audit log.</p>
      {error && <p className="notice err">{error}</p>}
      {data && (
        <>
          <div className="kpi-grid" style={{ marginTop: 20 }}>
            <div className="kpi-card"><p>AI replies this month</p><strong>{data.usage.aiReplies} / {data.usage.aiLimit}</strong></div>
            <div className="kpi-card"><p>SMS sent this month</p><strong>{data.usage.sms}</strong></div>
            <div className="kpi-card"><p>Payments verified / pending</p><strong>{data.payments.verified} / {data.payments.pending}</strong></div>
            <div className="kpi-card"><p>Fallback order</p><strong style={{ fontSize: 14, lineHeight: 1.6 }}>AI: {data.order.ai.join(' → ')}<br />SMS: {data.order.sms.join(' → ')}</strong></div>
          </div>
          {group('AI providers', data.providers.ai, 'Website chat assistant. Answers only from published EngelsTech content, then hands over to a person.')}
          {group('SMS providers', data.providers.sms, 'New-request alerts and notifications. Amharic SMS: keep messages under 70 characters.')}
          {group('Payment providers', data.providers.payments, 'Every payment is re-verified with the provider on the server before any service is given.')}
        </>
      )}
    </>
  );
}

/* ─── Audit log ───────────────────────────────────────── */

type Log = { id: string; action: string; entity: string; entityId: string | null; userName: string | null; details: unknown; createdAt: string; ip: string | null };

export function AuditScreen() {
  const { data, error } = useApi<Paged<Log>>('/admin/audit');
  return (
    <>
      <h1 style={{ margin: '0 0 16px', fontSize: 28 }}>Audit log</h1>
      {error && <p className="notice err">{error}</p>}
      <div className="panel-box table-wrap">
        <table className="table">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>What</th><th>Details</th></tr></thead>
          <tbody>
            {data?.data.map((l) => (
              <tr key={l.id}>
                <td>{fmt(l.createdAt)}</td><td>{l.userName ?? '—'}</td><td><b>{l.action}</b></td><td>{l.entity}</td>
                <td style={{ fontSize: 12, color: 'var(--muted)', maxWidth: 360, wordBreak: 'break-word' }}>{l.details ? JSON.stringify(l.details) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ─── Website settings / social links ────────────────── */

const SOCIAL_PLATFORMS = ['Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'Twitter', 'TikTok', 'Telegram', 'WhatsApp'] as const;

export function SocialLinksScreen() {
  const { data, error, reload } = useApi<{ social: Record<string, string> }>('/admin/settings/social');
  const [form, setForm] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (data?.social) setForm(data.social);
  }, [data]);

  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/admin/settings/social', { method: 'PUT', body: form });
      setMsg({ ok: true, text: 'Social links saved. The footer will update immediately.' });
      void reload();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }

  return (
    <>
      <h1 style={{ margin: '0 0 6px', fontSize: 28 }}>Website settings</h1>
      <p style={{ margin: '0 0 24px', color: 'var(--muted)' }}>Social media links appear in the website footer. Leave a field empty to hide that platform.</p>
      {error && <p className="notice err">{error}</p>}
      <form className="panel-box form" style={{ maxWidth: 640 }} onSubmit={save}>
        <h2 style={{ margin: 0, fontSize: 18 }}>Social media links</h2>
        <div className="grid-2" style={{ gap: 12 }}>
          {SOCIAL_PLATFORMS.map((p) => (
            <div className="field" key={p}>
              <label htmlFor={`social-${p}`}>{p}</label>
              <input
                id={`social-${p}`}
                className="input"
                type="url"
                placeholder={`https://${p.toLowerCase()}.com/engelstech`}
                value={form[p] ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, [p]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        {msg && <div className={`notice ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
        <button className="btn btn-primary" style={{ justifySelf: 'start' }}>Save links</button>
      </form>
    </>
  );
}

/* ─── My account ──────────────────────────────────────── */

export function AccountScreen() {
  const [form, setForm] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/auth/change-password', { method: 'POST', body: form });
      setMsg({ ok: true, text: 'Password changed.' });
      setForm({ current: '', next: '' });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }
  return (
    <form className="panel-box form" style={{ maxWidth: 480 }} onSubmit={submit}>
      <h1 style={{ margin: 0, fontSize: 24 }}>Change my password</h1>
      <div className="field"><label htmlFor="cur">Current password</label><input id="cur" className="input" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} required /></div>
      <div className="field"><label htmlFor="nw">New password (10+ characters)</label><input id="nw" className="input" type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} required minLength={10} /></div>
      {msg && <div className={`notice ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
      <button className="btn btn-primary" style={{ justifySelf: 'start' }}>Save</button>
    </form>
  );
}
