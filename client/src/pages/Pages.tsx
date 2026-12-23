import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHero } from '../components/Layout';
import { Icon } from '../components/Icon';
import { ErrorNote, IdeaCard, Loading, ProductCard, ProjectCard, SmallProductCard, StatusBadge } from '../components/Cards';
import { LeadForm, type LeadType } from '../components/LeadForm';
import { CtaBand, Story } from './Home';
import { useApi } from '../lib/api';
import { useI18n } from '../i18n/I18n';
import { CONTACT } from '../lib/contact';
import { CATEGORY_LABEL, type Article, type Idea, type Product, type Project, type Service } from '../lib/types';
import { INSIGHT_CATEGORIES, LEADERSHIP, WHYS } from '../content/static';

/* ─── Products ─────────────────────────────────────────── */

export function ProductsPage() {
  const { data, error, loading } = useApi<Product[]>('/public/products');
  const featured = data?.filter((p) => p.featured) ?? [];
  const more = data?.filter((p) => !p.featured) ?? [];
  return (
    <>
      <PageHero eyebrow="Products" title="Software products built for Ethiopian organizations.">
        <p className="lead" style={{ marginTop: 18, maxWidth: 640 }}>Each product works with the Ethiopian calendar, in Amharic and English, and can connect to Telebirr and CBE Birr.</p>
      </PageHero>
      <section className="wrap section">
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        <div className="grid-2" style={{ gap: 24 }}>{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        {more.length > 0 && <div className="grid-3" style={{ marginTop: 32 }}>{more.map((p) => <SmallProductCard key={p.id} p={p} />)}</div>}
      </section>
      <CtaBand />
    </>
  );
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const { data: p, error, loading } = useApi<Product>(`/public/products/${slug}`);
  return (
    <>
      <PageHero eyebrow={p ? CATEGORY_LABEL[p.category] ?? 'Product' : 'Product'} title={p?.name ?? (loading ? '…' : 'Product')}>
        {p && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18, alignItems: 'center' }}>
            <StatusBadge status={p.status} />
            {p.platforms.map((x) => <span key={x} className="badge" style={{ background: '#1B3460', color: '#C6E1F8' }}>{x}</span>)}
          </div>
        )}
      </PageHero>
      {error && <ErrorNote message={error} />}
      {p && (
        <section className="wrap section split" style={{ alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>
            <p className="lead" style={{ marginTop: 0, color: 'var(--ink)', fontSize: 20 }}>{p.summary}</p>
            {p.description && <div className="prose" style={{ marginTop: 20 }}>{p.description.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>}
            {p.imageUrl && <img src={p.imageUrl} alt={`${p.name} screenshot`} style={{ borderRadius: 16, border: '1px solid var(--line)', marginTop: 24 }} />}
            <h2 style={{ fontSize: 24, marginTop: 32 }}>Key features</h2>
            <ul style={{ display: 'grid', gap: 10, padding: 0, listStyle: 'none', marginTop: 16 }}>
              {p.features.map((f) => (
                <li key={f} className="card-row" style={{ alignItems: 'center', gap: 12 }}>
                  <span className="icon-tile" style={{ width: 32, height: 32, borderRadius: 8 }}><Icon name="arrow" size={16} /></span>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{f}</span>
                </li>
              ))}
            </ul>
            {p.demoUrl && <a href={p.demoUrl} className="btn btn-outline" target="_blank" rel="noreferrer" style={{ marginTop: 16 }}>Open live demo →</a>}
          </div>
          <div className="card" style={{ position: 'sticky', top: 24 }}>
            <h2 style={{ margin: 0, fontSize: 22 }}>Request a demo</h2>
            <p>We will show you {p.name} with your own example data.</p>
            <div style={{ marginTop: 18 }}><LeadForm defaultType="DEMO" subject={p.name} lockType /></div>
          </div>
        </section>
      )}
    </>
  );
}

/* ─── Services ─────────────────────────────────────────── */

export function ServicesPage() {
  const { data, error, loading } = useApi<Service[]>('/public/services');
  return (
    <>
      <PageHero eyebrow="Services" title="One partner for all your technology.">
        <p className="lead" style={{ marginTop: 18, maxWidth: 640 }}>Software, infrastructure, training, consultancy and support, from one team in Hawassa.</p>
      </PageHero>
      <section className="wrap section">
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        <div className="grid-3">
          {data?.map((s) => (
            <div className="card reveal" key={s.id}>
              <div className="icon-tile"><Icon name={s.icon} /></div>
              <h3 style={{ marginTop: 16 }}>{s.title}</h3>
              <p>{s.body}</p>
              <Link to={`/contact?type=QUOTE&subject=${encodeURIComponent(s.title)}`} className="link-line" style={{ display: 'inline-block', textDecoration: 'none' }}>Ask for a quotation →</Link>
            </div>
          ))}
        </div>
        <div className="card" style={{ marginTop: 32 }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>IT support packages</h2>
          <p>Monthly and annual support contracts for companies and individuals, remote and on-site. Ask for the package list and prices.</p>
          <Link to="/contact?type=QUOTE&subject=IT%20support%20package" className="btn btn-primary" style={{ marginTop: 16 }}>Get the package list</Link>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ─── Portfolio ────────────────────────────────────────── */

const PORTFOLIO_CATS = ['all', 'healthcare', 'finance', 'websites', 'pos', 'digital', 'education'];

export function PortfolioPage() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') ?? 'all';
  const { data, error, loading } = useApi<Project[]>(`/public/projects?category=${cat}`);
  return (
    <>
      <PageHero eyebrow="Portfolio" title="Systems we have built for real organizations." />
      <section className="wrap section">
        <div role="group" aria-label="Filter projects" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {PORTFOLIO_CATS.map((c) => (
            <button key={c} className="filter" aria-pressed={cat === c} onClick={() => setParams(c === 'all' ? {} : { category: c })}>
              {c === 'all' ? 'All' : CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        {data && data.length === 0 && <p style={{ marginTop: 28, color: 'var(--muted)' }}>No published projects in this category yet.</p>}
        <div className="grid-3" style={{ marginTop: 28 }}>{data?.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      </section>
      <CtaBand />
    </>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { data: p, error } = useApi<Project>(`/public/projects/${slug}`);
  return (
    <>
      <PageHero eyebrow={p ? CATEGORY_LABEL[p.category] ?? 'Project' : 'Project'} title={p?.title ?? '…'}>
        {p && <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}><StatusBadge status={p.status} />{p.platforms.map((x) => <span key={x} className="badge" style={{ background: '#1B3460', color: '#C6E1F8' }}>{x}</span>)}</div>}
      </PageHero>
      {error && <ErrorNote message={error} />}
      {p && (
        <section className="wrap section" style={{ maxWidth: 900 }}>
          {p.imageUrl && <img src={p.imageUrl} alt={`${p.title} screenshot`} style={{ borderRadius: 16, border: '1px solid var(--line)', marginBottom: 32 }} />}
          {p.client && p.clientConsent && <p className="project-label">Client: {p.client}</p>}
          <p className="lead" style={{ color: 'var(--ink)', fontSize: 20 }}>{p.summary}</p>
          {p.challenge && <><h2 style={{ fontSize: 22, marginTop: 32 }}>Challenge</h2><p className="lead">{p.challenge}</p></>}
          {p.solution && <><h2 style={{ fontSize: 22, marginTop: 24 }}>What we built</h2><p className="lead">{p.solution}</p></>}
          {p.result && <><h2 style={{ fontSize: 22, marginTop: 24 }}>Result</h2><p className="lead">{p.result}</p></>}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
            {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">Live demo →</a>}
            <Link to={`/contact?type=DEMO&subject=${encodeURIComponent(p.title)}`} className="btn btn-outline">I want a similar system</Link>
          </div>
        </section>
      )}
    </>
  );
}

/* ─── Innovation Lab ───────────────────────────────────── */

export function InnovationPage() {
  const { data, error, loading } = useApi<Idea[]>('/public/ideas');
  const { t } = useI18n();
  return (
    <>
      <PageHero eyebrow={t.sections.lab} title={t.sections.labTitle}>
        <p className="lead" style={{ marginTop: 18, maxWidth: 680 }}>We share the problem and our vision. If you want to partner, invest or pilot an idea, tell us.</p>
      </PageHero>
      <section className="dark">
        <div className="wrap section">
          {loading && <Loading />}
          {error && <ErrorNote message={error} />}
          <div className="grid-3">{data?.map((i) => <IdeaCard key={i.id} idea={i} />)}</div>
        </div>
      </section>
    </>
  );
}

/* ─── Insights ─────────────────────────────────────────── */

export function InsightsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category');
  const [q, setQ] = useState('');
  const { data, error, loading } = useApi<Article[]>(`/public/articles${category ? `?category=${encodeURIComponent(category)}` : ''}`);
  const list = (data ?? []).filter((a) => !q || `${a.title} ${a.excerpt}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHero eyebrow="Insights & knowledge center" title="Learn technology with us." />
      <section className="wrap section">
        <label htmlFor="article-search" className="sr-only">Search articles</label>
        <input id="article-search" className="input" placeholder="Search articles…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 420 }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
          <button className="filter" aria-pressed={!category} onClick={() => setParams({})}>All</button>
          {INSIGHT_CATEGORIES.map((c) => <button key={c} className="filter" aria-pressed={category === c} onClick={() => setParams({ category: c })}>{c}</button>)}
        </div>
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        {data && list.length === 0 && <p style={{ marginTop: 28, color: 'var(--muted)' }}>No articles here yet. Our first articles are coming soon.</p>}
        <div className="grid-3" style={{ marginTop: 28 }}>
          {list.map((a) => (
            <Link to={`/insights/${a.slug}`} className="card" key={a.id} style={{ padding: 0, overflow: 'hidden' }}>
              {a.coverUrl ? <img src={a.coverUrl} alt="" style={{ height: 160, width: '100%', objectFit: 'cover' }} loading="lazy" /> : <div style={{ height: 120, background: 'var(--navy)' }} />}
              <div style={{ padding: 22 }}>
                <p className="eyebrow" style={{ fontSize: 12 }}>{a.category}</p>
                <h3 style={{ marginTop: 8, fontSize: 19, lineHeight: 1.35 }}>{a.title}</h3>
                <p style={{ fontSize: 14 }}>{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const { data: a, error } = useApi<Article>(`/public/articles/${slug}`);
  return (
    <>
      <PageHero eyebrow={a?.category ?? 'Insights'} title={a?.title ?? '…'}>
        {a && <p style={{ marginTop: 14, color: 'var(--on-dark-muted)' }}>{a.authorName ?? 'EngelsTech team'} · {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</p>}
      </PageHero>
      {error && <ErrorNote message={error} />}
      {a && (
        <article className="wrap section">
          {a.coverUrl && <img src={a.coverUrl} alt="" style={{ borderRadius: 16, marginBottom: 32, maxWidth: 760 }} />}
          <div className="prose">{a.body.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}</div>
        </article>
      )}
    </>
  );
}

/* ─── About, careers, contact ──────────────────────────── */

export function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About EngelsTech" title="A licensed Ethiopian software and IT company, based in Hawassa." />
      <section className="wrap section split" style={{ alignItems: 'start' }}>
        <div>
          <p className="eyebrow">Vision</p>
          <p className="lead" style={{ color: 'var(--ink)' }}>To become a leading technology company in Ethiopia and Africa, delivering innovative, reliable and scalable digital solutions that transform how organizations operate.</p>
          <p className="eyebrow" style={{ marginTop: 28 }}>Mission</p>
          <p className="lead" style={{ color: 'var(--ink)' }}>To empower organizations through modern technology, efficient software systems and exceptional IT consultancy — carried out with the honesty and faithfulness of a trusted messenger.</p>
        </div>
        <div className="card">
          <h2 style={{ margin: 0, fontSize: 22 }}>Leadership and team</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 14 }}>
            {LEADERSHIP.map(([name, role]) => (
              <li key={name} className="card-row" style={{ alignItems: 'center' }}>
                <span className="icon-tile" style={{ borderRadius: '50%', fontWeight: 800, color: 'var(--blue-dark)' }}>{name.split(' ').map((w) => w[0]).join('')}</span>
                <span><b>{name}</b><br /><span style={{ color: 'var(--muted)', fontSize: 14 }}>{role}</span></span>
              </li>
            ))}
          </ul>
          <p style={{ fontSize: 14 }}>With a remote team of developers and engineers working across software, hardware and networks.</p>
        </div>
      </section>
      <section className="bg-soft">
        <div className="wrap section">
          <h2 className="h2" style={{ marginTop: 0 }}>Why organizations choose us</h2>
          <div className="grid-3" style={{ marginTop: 32 }}>
            {WHYS.map(([title, body]) => <div className="card" key={title}><h3 style={{ fontSize: 19 }}>{title}</h3><p>{body}</p></div>)}
          </div>
        </div>
      </section>
      <Story />
      <CtaBand />
    </>
  );
}

export function CareersPage() {
  return (
    <>
      <PageHero eyebrow="Careers" title="Join a team building Ethiopia’s digital future.">
        <p className="lead" style={{ marginTop: 18, maxWidth: 640 }}>We welcome developers, network engineers, designers and graduates who want to learn and build honest, useful systems.</p>
      </PageHero>
      <section className="wrap section split" style={{ alignItems: 'start' }}>
        <div>
          <h2 style={{ fontSize: 24, marginTop: 0 }}>Opportunities</h2>
          <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
            {[
              ['Current vacancies', 'Open positions are announced here and on our social media.'],
              ['Internships', 'Hands-on experience on real client systems for students and fresh graduates.'],
              ['Graduate development program', 'Mentoring in software, networking and IT support.'],
            ].map(([t, b]) => <div className="card" key={t}><h3 style={{ fontSize: 18 }}>{t}</h3><p>{b}</p></div>)}
          </div>
        </div>
        <div className="card">
          <h2 style={{ margin: 0, fontSize: 22 }}>Send your CV</h2>
          <p>Tell us about yourself and paste a link to your CV (Google Drive, LinkedIn or GitHub).</p>
          <div style={{ marginTop: 18 }}><LeadForm defaultType="CAREER" lockType /></div>
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const [params] = useSearchParams();
  const type = (params.get('type') as LeadType) || 'CONTACT';
  const subject = params.get('subject') ?? '';
  return (
    <>
      <PageHero eyebrow="Contact" title="Let’s talk about your technology." />
      <section className="wrap section split" style={{ alignItems: 'start' }}>
        <div className="card">
          <LeadForm defaultType={type} subject={subject} />
        </div>
        <div style={{ display: 'grid', gap: 14 }}>
          {[
            ['whatsapp', 'Calls, WhatsApp and Telegram', CONTACT.mainPhone, CONTACT.whatsapp],
            ['phone', 'Second line', CONTACT.secondPhone, 'tel:+251911533764'],
            ['mail', 'General', CONTACT.emails.info, `mailto:${CONTACT.emails.info}`],
            ['mail', 'Sales and new projects', CONTACT.emails.contact, `mailto:${CONTACT.emails.contact}`],
            ['mail', 'Technical support', CONTACT.emails.support, `mailto:${CONTACT.emails.support}`],
            ['mail', 'Management', CONTACT.emails.management, `mailto:${CONTACT.emails.management}`],
            ['pin', 'Office', CONTACT.address, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('South Star International Hotel Hawassa')],
          ].map(([icon, label, value, href]) => (
            <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card card-row" style={{ padding: 18 }}>
              <span className="icon-tile"><Icon name={icon} /></span>
              <span><span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 700 }}>{label}</span><br /><b>{value}</b></span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

/* ─── Small pages ──────────────────────────────────────── */

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={kind === 'privacy' ? 'Privacy policy' : 'Terms of use'} />
      <section className="wrap section prose">
        {kind === 'privacy' ? (
          <>
            <p>EngelsTech PLC collects only the details you send us through our forms (name, phone, email, organization and message) so we can answer your request.</p>
            <p>We do not sell your details. Only authorized EngelsTech staff can see them, and every access to our admin system is recorded.</p>
            <p>To ask us to correct or delete your details, email {CONTACT.emails.info}.</p>
            <p><em>This is a starting text. Please have it reviewed by a legal adviser before launch.</em></p>
          </>
        ) : (
          <>
            <p>This website presents the services and products of EngelsTech PLC, Hawassa, Ethiopia. Information on this site is for general guidance; prices and delivery terms are set in a written agreement.</p>
            <p>Product names, logos and content on this site belong to EngelsTech PLC unless stated otherwise.</p>
            <p><em>This is a starting text. Please have it reviewed by a legal adviser before launch.</em></p>
          </>
        )}
      </section>
    </>
  );
}

export function PaymentCompletePage() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  const { data, error, loading } = useApi<{ status: string; amount: string; purpose: string }>(ref ? `/payments/chapa/verify/${ref}` : null);
  return (
    <>
      <PageHero eyebrow="Payment" title="Payment status" />
      <section className="wrap section">
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        {data && (
          <div className={`notice ${data.status === 'SUCCESS' ? 'ok' : 'err'}`}>
            {data.status === 'SUCCESS'
              ? `Payment confirmed: ETB ${data.amount} for ${data.purpose}. Thank you!`
              : `We could not confirm this payment yet (status: ${data.status}). If money left your account, contact us at ${CONTACT.mainPhone}.`}
          </div>
        )}
      </section>
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <PageHero eyebrow="404" title="This page was not found." />
      <section className="wrap section"><Link to="/" className="btn btn-primary">Go to the home page</Link></section>
    </>
  );
}
