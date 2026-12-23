import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { api, ApiError, useApi } from '../lib/api';
import { useAuth } from './auth';

/**
 * One screen to manage every kind of website content.
 * To add a field: add it to the server schema (server/src/routes/admin/content.ts) and to FIELDS below.
 */

type Field = {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'list' | 'bool' | 'number';
  options?: string[];
  help?: string;
  required?: boolean;
};

const PUBLISH: Field = { key: 'publish', label: 'Publishing', type: 'select', options: ['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED'], help: 'Only the General Manager can publish. Others send items for approval.' };
const STATUS: Field = { key: 'status', label: 'Delivery status (badge)', type: 'select', options: ['LIVE', 'DELIVERED', 'IN_DEVELOPMENT', 'CONCEPT'], help: 'Be honest: never mark a concept as live.' };
const ORDER: Field = { key: 'sortOrder', label: 'Order (smaller shows first)', type: 'number' };
const ICONS = ['code', 'web', 'phone', 'ai', 'cloud', 'db', 'shield', 'plug', 'bulb', 'chart', 'people', 'cart', 'coin', 'card', 'gear', 'bank', 'heart', 'school', 'gov', 'globe', 'store', 'factory', 'bed', 'lock'];

const CONFIG: Record<string, { title: string; titleField: string; fields: Field[]; columns: string[] }> = {
  products: {
    title: 'Products',
    titleField: 'name',
    columns: ['name', 'category', 'status', 'featured', 'publish'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['healthcare', 'finance', 'education', 'hospitality', 'business', 'custom'] },
      STATUS,
      { key: 'summary', label: 'Short summary (cards)', type: 'textarea', required: true },
      { key: 'description', label: 'Full description (product page). Leave an empty line between paragraphs.', type: 'textarea' },
      { key: 'features', label: 'Key features (one per line)', type: 'list' },
      { key: 'platforms', label: 'Platforms (one per line: Web, Android, iOS, Desktop)', type: 'list' },
      { key: 'imageUrl', label: 'Screenshot URL', type: 'text', help: 'Upload the image to the server (see README) and paste its address here.' },
      { key: 'demoUrl', label: 'Live demo URL', type: 'text' },
      { key: 'featured', label: 'Show as a large card on the home page', type: 'bool' },
      ORDER,
      PUBLISH,
    ],
  },
  projects: {
    title: 'Portfolio projects',
    titleField: 'title',
    columns: ['title', 'category', 'status', 'featured', 'publish'],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['healthcare', 'finance', 'websites', 'pos', 'digital', 'education'] },
      { key: 'client', label: 'Client name', type: 'text' },
      { key: 'clientConsent', label: 'The client agreed to be named on the website', type: 'bool' },
      STATUS,
      { key: 'summary', label: 'Summary', type: 'textarea', required: true },
      { key: 'challenge', label: 'Challenge (case study)', type: 'textarea' },
      { key: 'solution', label: 'What we built', type: 'textarea' },
      { key: 'result', label: 'Measured result (only real, confirmed numbers)', type: 'textarea' },
      { key: 'platforms', label: 'Platforms (one per line)', type: 'list' },
      { key: 'imageUrl', label: 'Screenshot URL', type: 'text' },
      { key: 'demoUrl', label: 'Live demo URL', type: 'text' },
      { key: 'featured', label: 'Feature on the home page (max 3 shown)', type: 'bool' },
      ORDER,
      PUBLISH,
    ],
  },
  services: {
    title: 'Services',
    titleField: 'title',
    columns: ['title', 'icon', 'core', 'publish'],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'body', label: 'Description', type: 'textarea', required: true },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'core', label: 'Main service (large dark card)', type: 'bool' },
      ORDER,
      PUBLISH,
    ],
  },
  industries: {
    title: 'Industries',
    titleField: 'name',
    columns: ['name', 'icon', 'publish'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'body', label: 'Description', type: 'textarea', required: true },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      ORDER,
      PUBLISH,
    ],
  },
  ideas: {
    title: 'Innovation Lab ideas',
    titleField: 'name',
    columns: ['name', 'stage', 'publish'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'stage', label: 'Stage', type: 'select', options: ['Concept', 'Research', 'Prototype', 'Pilot'] },
      { key: 'problem', label: 'The problem', type: 'textarea', required: true },
      { key: 'idea', label: 'Our idea (vision only — never the technical design)', type: 'textarea', required: true },
      ORDER,
      PUBLISH,
    ],
  },
  articles: {
    title: 'Insights articles',
    titleField: 'title',
    columns: ['title', 'category', 'publish'],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['Technology news', 'AI news', 'Software and innovation', 'IT tips', 'Digital transformation', 'Business management', 'Leadership', 'Technology education', 'Cybersecurity awareness'] },
      { key: 'excerpt', label: 'Short summary', type: 'textarea', required: true },
      { key: 'body', label: 'Article text (empty line between paragraphs)', type: 'textarea' },
      { key: 'coverUrl', label: 'Cover image URL', type: 'text' },
      PUBLISH,
    ],
  },
};

type Row = Record<string, unknown> & { id: string };

export function ContentManager() {
  const { kind = 'products' } = useParams();
  const cfg = CONFIG[kind];
  const { can } = useAuth();
  const { data, error, loading, reload } = useApi<Row[]>(cfg ? `/admin/content/${kind}` : null);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [filter, setFilter] = useState('');
  const [q, setQ] = useState('');

  if (!cfg) return <p>Unknown section.</p>;
  const rows = (data ?? []).filter(
    (r) => (!filter || r.publish === filter) && (!q || String(r[cfg.titleField]).toLowerCase().includes(q.toLowerCase())),
  );
  const pending = (data ?? []).filter((r) => r.publish === 'PENDING_APPROVAL').length;

  async function quickPublish(r: Row) {
    await api(`/admin/content/${kind}/${r.id}`, { method: 'PUT', body: { publish: 'PUBLISHED' } });
    void reload();
  }

  return (
    <>
      <h1 style={{ margin: '0 0 6px', fontSize: 28 }}>{cfg.title}</h1>
      {pending > 0 && <p className="notice" style={{ background: '#fff1db', color: '#8a4b00', margin: '10px 0 18px' }}>{pending} item(s) waiting for approval. Check each one is true before publishing.</p>}
      <div className="toolbar">
        <button className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>+ Add new</button>
        <label className="sr-only" htmlFor="flt">Filter</label>
        <select id="flt" className="select" style={{ width: 'auto', minHeight: 40 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option><option value="PUBLISHED">Published</option><option value="PENDING_APPROVAL">Waiting for approval</option><option value="DRAFT">Drafts</option>
        </select>
        <label className="sr-only" htmlFor="q">Search</label>
        <input id="q" className="input" style={{ maxWidth: 260, minHeight: 40 }} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && <p>Loading…</p>}
      {error && <p className="notice err">{error}</p>}
      <div className="panel-box table-wrap">
        <table className="table">
          <thead><tr>{cfg.columns.map((c) => <th key={c}>{c}</th>)}<th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {cfg.columns.map((c) => (
                  <td key={c}>
                    {c === 'publish' ? <span className={`pub pub-${r.publish}`}>{String(r.publish).replace('_', ' ').toLowerCase()}</span>
                      : typeof r[c] === 'boolean' ? (r[c] ? 'Yes' : '—')
                      : c === cfg.titleField ? <b>{String(r[c])}</b> : String(r[c] ?? '')}
                  </td>
                ))}
                <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                  {r.publish === 'PENDING_APPROVAL' && can('GENERAL_MANAGER') && (
                    <button className="btn btn-primary btn-sm" style={{ marginRight: 6 }} onClick={() => quickPublish(r)}>Approve</button>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(r)}>Edit</button>
                </td>
              </tr>
            ))}
            {data && rows.length === 0 && <tr><td colSpan={cfg.columns.length + 1}>Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {editing && (
        <Editor
          kind={kind}
          cfg={cfg}
          row={editing === 'new' ? null : editing}
          canDelete={can('GENERAL_MANAGER')}
          onClose={(changed) => { setEditing(null); if (changed) void reload(); }}
        />
      )}
    </>
  );
}

function Editor({ kind, cfg, row, canDelete, onClose }: {
  kind: string; cfg: (typeof CONFIG)[string]; row: Row | null; canDelete: boolean; onClose: (changed: boolean) => void;
}) {
  const initial: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    const v = row?.[f.key];
    initial[f.key] = f.type === 'list' ? ((v as string[]) ?? []).join('\n') : f.type === 'bool' ? !!v : v ?? (f.type === 'select' ? f.options?.[0] : f.type === 'number' ? 0 : '');
  }
  if (!row) initial.publish = 'DRAFT';
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErrors({});
    const body: Record<string, unknown> = {};
    for (const f of cfg.fields) {
      const v = values[f.key];
      body[f.key] = f.type === 'list' ? String(v).split('\n').map((x) => x.trim()).filter(Boolean)
        : f.type === 'number' ? Number(v) : f.type === 'text' || f.type === 'textarea' ? (String(v ?? '').trim() || (f.required ? '' : null)) : v;
    }
    try {
      await api(`/admin/content/${kind}${row ? `/${row.id}` : ''}`, { method: row ? 'PUT' : 'POST', body });
      onClose(true);
    } catch (err) {
      setMsg((err as Error).message);
      if (err instanceof ApiError) setErrors(Object.fromEntries(err.fields.map((f) => [f.field, f.message])));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!row || !confirm(`Delete "${row[cfg.titleField]}"? This cannot be undone.`)) return;
    try {
      await api(`/admin/content/${kind}/${row.id}`, { method: 'DELETE' });
      onClose(true);
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <div className="drawer-backdrop" onClick={(e) => e.target === e.currentTarget && onClose(false)}>
      <form className="drawer form" onSubmit={save} aria-label={row ? 'Edit item' : 'New item'}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>{row ? `Edit: ${row[cfg.titleField]}` : `New ${cfg.title.toLowerCase()}`}</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onClose(false)}>Close</button>
        </div>
        {cfg.fields.map((f) => (
          <div className="field" key={f.key}>
            {f.type === 'bool' ? (
              <label className="check"><input type="checkbox" checked={!!values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.checked })} /> {f.label}</label>
            ) : (
              <>
                <label htmlFor={`f-${f.key}`}>{f.label}{f.required && ' *'}</label>
                {f.type === 'textarea' || f.type === 'list' ? (
                  <textarea id={`f-${f.key}`} className="textarea" value={String(values[f.key] ?? '')} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} rows={f.key === 'body' || f.key === 'description' ? 10 : 4} />
                ) : f.type === 'select' ? (
                  <select id={`f-${f.key}`} className="select" value={String(values[f.key] ?? '')} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>
                    {f.options?.map((o) => <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>)}
                  </select>
                ) : (
                  <input id={`f-${f.key}`} className="input" type={f.type === 'number' ? 'number' : 'text'} value={String(values[f.key] ?? '')} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                )}
              </>
            )}
            {f.help && <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted)' }}>{f.help}</p>}
            {errors[f.key] && <p className="field-error">{errors[f.key]}</p>}
          </div>
        ))}
        {msg && <div className="notice err" role="alert">{msg}</div>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          {row && canDelete && <button type="button" className="btn btn-outline" style={{ color: '#9B1C1C' }} onClick={remove}>Delete</button>}
        </div>
      </form>
    </div>
  );
}
