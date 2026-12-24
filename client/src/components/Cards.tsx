import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18n';
import { CATEGORY_LABEL, STATUS_LABEL, type Delivery, type Idea, type Product, type Project } from '../lib/types';

export function StatusBadge({ status }: { status: Delivery }) {
  return <span className={`badge badge-${status}`}>● {STATUS_LABEL[status]}</span>;
}

/** dmazing-style visual product card */
export function ProductCard({ p }: { p: Product }) {
  const { t } = useI18n();
  return (
    <article className="pcard">
      <Link to={`/products/${p.slug}`} className="pcard-img-link" tabIndex={-1} aria-hidden="true">
        <div className="pcard-img">
          {p.imageUrl ? (
            <img src={p.imageUrl} alt={`${p.name} screenshot`} loading="lazy" />
          ) : (
            <div className="pcard-placeholder" />
          )}
          <div className="pcard-overlay">
            <span className="pcard-cta">{t.common.viewProduct} →</span>
          </div>
        </div>
      </Link>
      <div className="pcard-body">
        <div className="pcard-tags">
          <StatusBadge status={p.status} />
          <span className="pcard-tag">{CATEGORY_LABEL[p.category] ?? p.category}</span>
        </div>
        <Link to={`/products/${p.slug}`} className="pcard-title-link">
          <h3 className="pcard-title">{p.name}</h3>
        </Link>
        <p className="pcard-summary">{p.summary}</p>
        <div className="pcard-footer">
          <span className="pcard-platforms">{p.platforms.join(' · ')}</span>
          <Link
            to={`/contact?type=DEMO&subject=${encodeURIComponent(p.name)}`}
            className="pcard-demo-btn"
          >
            {t.common.requestDemo}
          </Link>
        </div>
      </div>
    </article>
  );
}

const PRODUCT_ICON: Record<string, string> = {
  'performance-management': 'chart', 'hr-payroll': 'people', 'sales-inventory-pos': 'cart',
  'financial-management': 'coin', 'digital-payments': 'card', 'custom-software': 'gear',
};

export function SmallProductCard({ p }: { p: Product }) {
  const { t } = useI18n();
  return (
    <Link to={`/products/${p.slug}`} className="card card-row reveal" style={{ padding: 22 }}>
      <div className="icon-tile"><Icon name={PRODUCT_ICON[p.slug] ?? 'gear'} /></div>
      <div style={{ minWidth: 0 }}>
        <h3 style={{ fontSize: 17 }}>{p.name}</h3>
        <p style={{ fontSize: 14 }}>{p.summary}</p>
        <p className="link-line">{t.common.requestDemo} →</p>
      </div>
    </Link>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  const { t } = useI18n();
  return (
    <Link to={`/portfolio/${p.slug}`} className="card reveal" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="badge" style={{ background: 'var(--tint-2)', color: 'var(--blue-dark)' }}>{CATEGORY_LABEL[p.category] ?? p.category}</span>
        <StatusBadge status={p.status} />
      </div>
      <h3>{p.title}</h3>
      {p.challenge ? (
        <>
          <div><p className="project-label">{t.common.challenge}</p><p style={{ marginTop: 4, color: 'var(--ink)' }}>{p.challenge}</p></div>
          <div><p className="project-label">{t.common.built}</p><p style={{ marginTop: 4, color: 'var(--ink)' }}>{p.solution}</p></div>
        </>
      ) : (
        <p>{p.summary}</p>
      )}
      {p.result ? (
        <div className="result-box real">{t.common.result}: {p.result}</div>
      ) : p.challenge ? (
        <div className="result-box">{t.common.resultPending}</div>
      ) : null}
      <p className="link-line" style={{ marginTop: 'auto' }}>{p.platforms.join(' · ')}</p>
    </Link>
  );
}

export function IdeaCard({ idea }: { idea: Idea }) {
  const { t } = useI18n();
  const stages = ['Concept', 'Research', 'Prototype', 'Pilot'];
  const at = Math.max(0, stages.indexOf(idea.stage));
  return (
    <div className="dark-card reveal">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
          <circle className="ping" cx="22" cy="22" r="14" fill="none" stroke="#1D89E4" strokeWidth="2" />
          <circle cx="22" cy="22" r="7" fill="#1D89E4" />
        </svg>
        <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--tint)', border: '1px solid #3A5582', borderRadius: 999, padding: '5px 10px' }}>{idea.stage}</span>
      </div>
      <h3>{idea.name}</h3>
      <p><strong>Problem:</strong> {idea.problem}</p>
      <p><strong>Our idea:</strong> {idea.idea}</p>
      <div>
        <div className="stage-bar" aria-label={`Stage: ${idea.stage}`}>
          {stages.map((s, i) => <span key={s} className={i <= at ? 'on' : ''} />)}
        </div>
        <p style={{ marginTop: 8, fontSize: 12, color: '#8FA7C4' }}>Concept → Research → Prototype → Pilot</p>
      </div>
      <Link to={`/contact?type=PARTNER&subject=${encodeURIComponent(idea.name)}`} style={{ color: 'var(--blue-light)', fontWeight: 800, fontSize: 15, textDecoration: 'none' }}>
        {t.common.partner} →
      </Link>
    </div>
  );
}

export function Loading() {
  const { t } = useI18n();
  return <p style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>{t.common.loading}</p>;
}

export function ErrorNote({ message }: { message: string }) {
  return <p className="notice err" style={{ margin: 24 }}>{message}</p>;
}
