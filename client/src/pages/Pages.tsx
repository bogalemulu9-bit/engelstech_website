import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHero } from '../components/Layout';
import { Icon } from '../components/Icon';
import { ErrorNote, IdeaCard, Loading, ProductCard, ProjectCard, StatusBadge } from '../components/Cards';
import { LeadForm, type LeadType } from '../components/LeadForm';
import { CtaBand, Story } from './Home';
import { useApi } from '../lib/api';
import { useI18n } from '../i18n/I18n';
import { CONTACT } from '../lib/contact';
import { CATEGORY_LABEL, type Article, type Idea, type Product, type Project, type Service } from '../lib/types';
import { CORE_VALUES, INSIGHT_CATEGORIES, LEADERSHIP, PKG_TIERS, SERVICE_PROCESS, SERVICE_TRUST, WHYS } from '../content/static';
import { Dots, Header } from '../components/Layout';
import { stagger } from '../lib/scroll';

/* ─── Products ─────────────────────────────────────────── */

export function ProductsPage() {
  const { data, error, loading } = useApi<Product[]>('/public/products');
  return (
    <>
      <PageHero eyebrow="Products" title="Software products built for Ethiopian organizations.">
        <p className="lead" style={{ marginTop: 18, maxWidth: 640 }}>Each product works with the Ethiopian calendar, in Amharic and English, and can connect to Telebirr and CBE Birr.</p>
      </PageHero>
      <section className="prods-dark-band">
        <div className="wrap">
          {loading && <Loading />}
          {error && <ErrorNote message={error} />}
          <div className="pcard-grid">
            {(data ?? []).map((p, i) => (
              <div key={p.id} className="reveal" style={stagger(i)}>
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        </div>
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
  const { data: services, error, loading } = useApi<Service[]>('/public/services');

  return (
    <>
      {/* ── 1. Hero ─────────────────────────────────────────────── */}
      <section className="page-hero svc-hero">
        <Dots id="dots-svc" />
        <Header />
        <div className="wrap svc-hero-body">
          <span className="section-label svc-hero-label">Our Services</span>
          <h1 className="h1 svc-hero-h1">One Partner for All Your Technology.</h1>
          <p className="lead svc-hero-lead">
            From custom software and digital transformation to IT infrastructure, cybersecurity,
            training and ongoing support — ENGELSTECH helps organizations build, connect and
            manage technology with confidence.
          </p>
          <div className="svc-hero-ctas">
            <a href="#svc-services" className="btn btn-primary">
              Explore Our Services <span className="arrow" aria-hidden="true">→</span>
            </a>
            <Link to="/contact?type=QUOTE" className="btn btn-ghost">Request a Consultation</Link>
          </div>
        </div>
      </section>

      {/* ── 2. Core Services ─────────────────────────────────────── */}
      <section className="wrap section" id="svc-services">
        <div className="reveal">
          <span className="section-label">Core Technology Services</span>
          <h2 className="h2" style={{ maxWidth: 640, marginTop: 10, marginBottom: 52 }}>
            Everything your organization needs, from one trusted team.
          </h2>
        </div>
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        {services && (
          <div className="svc-grid">
            {services.map((s, i) => {
              const num = String(i + 1).padStart(2, '0');
              if (s.core) {
                return (
                  <div key={s.id} className="card svc-card svc-featured core-card reveal">
                    <div className="icon-tile svc-feat-icon"><Icon name={s.icon} size={26} /></div>
                    <h3 className="svc-feat-title">{s.title}</h3>
                    <p style={{ maxWidth: 440 }}>{s.body}</p>
                    <div className="terminal svc-terminal" aria-hidden="true">
                      <div><span className="ps">$ </span>init --client "EthiopianOrg"</div>
                      <div><span className="ok">✓</span> Amharic + English support ready</div>
                      <div><span className="ok">✓</span> Ethiopian calendar integrated</div>
                      <div><span className="ok">✓</span> Telebirr + CBE Birr connected</div>
                      <div><span className="ok">✓</span> Build complete — going live</div>
                    </div>
                    <Link
                      to={`/contact?type=QUOTE&subject=${encodeURIComponent(s.title)}`}
                      className="btn btn-primary"
                      style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                    >
                      Request a quotation
                    </Link>
                  </div>
                );
              }
              return (
                <div key={s.id} className="card svc-card reveal" style={stagger(i, 0.06)}>
                  <div className="svc-card-head">
                    <div className="icon-tile"><Icon name={s.icon} /></div>
                    <span className="svc-num" aria-hidden="true">{num}</span>
                  </div>
                  <h3 style={{ marginTop: 14, fontSize: 18 }}>{s.title}</h3>
                  <p style={{ flex: 1 }}>{s.body}</p>
                  <Link
                    to={`/contact?type=QUOTE&subject=${encodeURIComponent(s.title)}`}
                    className="link-line"
                    style={{ marginTop: 'auto' }}
                  >
                    Request a quotation →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── 3. IT Support Packages ───────────────────────────────── */}
      <section className="bg-soft">
        <div className="wrap section">
          <div className="reveal" style={{ maxWidth: 760, marginBottom: 48 }}>
            <span className="section-label">IT Support Packages</span>
            <h2 className="h2" style={{ marginTop: 10 }}>Reliable IT Support. Without the Complexity.</h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Keep your organization running with dependable remote and on-site IT support,
              preventive maintenance and technical assistance.
            </p>
          </div>
          <div className="grid-3" style={{ marginBottom: 36 }}>
            {PKG_TIERS.map(({ tier, icon, description, highlight }, i) => (
              <div
                key={tier}
                className={`card pkg-card reveal${highlight ? ' pkg-highlight' : ''}`}
                style={stagger(i)}
              >
                <div
                  className="icon-tile"
                  style={highlight ? { background: 'var(--blue)', color: '#fff' } : undefined}
                >
                  <Icon name={icon} />
                </div>
                <h3 style={{ marginTop: 14 }}>{tier} Support</h3>
                <p style={{ flex: 1 }}>{description}</p>
                <p className="pkg-note">Pricing and details available on request.</p>
                <Link
                  to="/contact?type=QUOTE&subject=IT%20support%20package"
                  className={`btn ${highlight ? 'btn-primary' : 'btn-outline'}`}
                  style={{ marginTop: 8 }}
                >
                  Request details
                </Link>
              </div>
            ))}
          </div>
          <div className="reveal" style={{ textAlign: 'center' }}>
            <Link to="/contact?type=QUOTE&subject=IT%20support%20package" className="btn btn-primary">
              Get the IT Support Package List →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4. Why Choose ENGELSTECH ─────────────────────────────── */}
      <section className="dark">
        <div className="wrap section svc-trust-section">
          <div className="svc-trust-left reveal">
            <span className="section-label">Why ENGELSTECH</span>
            <h2 className="h2" style={{ marginTop: 10, maxWidth: 480 }}>
              The right technology partner for Ethiopian organizations.
            </h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Combining local expertise with enterprise-grade technical capability to deliver
              systems that actually work in your environment.
            </p>
            <Link to="/contact?type=QUOTE" className="btn btn-primary" style={{ marginTop: 32 }}>
              Start a Conversation
            </Link>
          </div>
          <div className="grid-2 svc-trust-grid reveal">
            {SERVICE_TRUST.map(([title, body]) => (
              <div key={title} className="trust-item">
                <span className="trust-check" aria-hidden="true">✓</span>
                <div>
                  <b>{title}</b>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Working Process ───────────────────────────────────── */}
      <section className="wrap section">
        <div className="reveal">
          <span className="section-label">Our Working Process</span>
          <h2 className="h2" style={{ marginTop: 10, maxWidth: 560 }}>
            How we turn your needs into working systems.
          </h2>
        </div>
        <div className="steps reveal" style={{ marginTop: 56 }}>
          <div className="steps-line"><div className="fill visible" /></div>
          {SERVICE_PROCESS.map(([name, body], i) => (
            <div key={name}>
              <div className={`step-num${i === SERVICE_PROCESS.length - 1 ? ' last' : ''}`}>{i + 1}</div>
              <h3>{name}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. Conversion CTA ────────────────────────────────────── */}
      <CtaBand />

      {/* ── 7. Careers ───────────────────────────────────────────── */}
      <section className="wrap svc-careers-section">
        <div className="card svc-careers reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 360px', minWidth: 0 }}>
            <span className="badge-gold" style={{ marginBottom: 14, display: 'inline-block' }}>We're hiring</span>
            <h2 style={{ margin: 0, fontSize: 'clamp(24px, 2.6vw, 36px)', lineHeight: 1.2 }}>
              Build Your Future with ENGELSTECH.
            </h2>
            <p style={{ marginTop: 12, maxWidth: 480, color: 'var(--muted)' }}>
              Explore career opportunities, internships and graduate development programmes
              for Ethiopia's emerging technology professionals.
            </p>
          </div>
          <Link to="/careers" className="btn btn-primary" style={{ flexShrink: 0 }}>
            Explore Careers →
          </Link>
        </div>
      </section>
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

function artReadingTime(body: string): number {
  return Math.max(1, Math.ceil(body.split(/\s+/).length / 200));
}

function renderArticleBody(body: string) {
  return body.split('\n\n').map((block, i) => {
    if (block.startsWith('## ')) return <h2 key={i} id={`section-${i}`} className="article-h2">{block.slice(3)}</h2>;
    if (block.startsWith('### ')) return <h3 key={i} className="article-h3">{block.slice(4)}</h3>;
    return <p key={i}>{block}</p>;
  });
}

function fmtDate(d: string | null, fmt: 'short' | 'long' = 'long') {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-GB', fmt === 'long'
    ? { day: 'numeric', month: 'long', year: 'numeric' }
    : { day: 'numeric', month: 'short', year: 'numeric' });
}

const PAGE_SIZE = 9;

export function InsightsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category');
  const [q, setQ] = useState('');
  const [showAll, setShowAll] = useState(false);

  const { data: allArticles, loading, error } = useApi<Article[]>('/public/articles');

  const filtered = useMemo(() => {
    let list = allArticles ?? [];
    if (category) list = list.filter((a) => a.category === category);
    if (q) list = list.filter((a) => `${a.title} ${a.excerpt}`.toLowerCase().includes(q.toLowerCase()));
    return list;
  }, [allArticles, category, q]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    (allArticles ?? []).forEach((a) => { counts[a.category] = (counts[a.category] ?? 0) + 1; });
    return counts;
  }, [allArticles]);

  const featured = !category && !q && filtered.length > 0 ? filtered[0] : null;
  const grid = featured ? filtered.slice(1) : filtered;
  const visible = showAll ? grid : grid.slice(0, PAGE_SIZE);

  useEffect(() => {
    document.title = category
      ? `${category} — Insights | ENGELSTECH`
      : 'Insights & Knowledge Center | ENGELSTECH';
    return () => { document.title = 'ENGELSTECH'; };
  }, [category]);

  function selectCat(c: string | null) {
    setShowAll(false);
    setQ('');
    c ? setParams({ category: c }) : setParams({});
  }

  return (
    <>
      {/* Hero */}
      <section className="ins-hero dark hero-section">
        <Header />
        <div className="wrap">
          <p className="eyebrow">Insights &amp; Knowledge Center</p>
          <h1 className="h1" style={{ maxWidth: 700 }}>Insights That Move Technology Forward.</h1>
          <p className="lead" style={{ maxWidth: 580, marginTop: 16 }}>
            Technology analysis and practical guides for Ethiopian organizations — written by practitioners.
          </p>
          <div style={{ marginTop: 28 }}>
            <label htmlFor="art-search" className="sr-only">Search articles</label>
            <input
              id="art-search"
              className="input ins-search"
              placeholder="Search articles…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setShowAll(false); }}
            />
          </div>
        </div>
      </section>

      {/* Featured article */}
      {featured && (
        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 0 }}>
          <p className="eyebrow">Featured</p>
          <Link to={`/insights/${featured.slug}`} className="ins-featured-card reveal">
            <div className="ins-featured-img">
              {featured.coverUrl
                ? <img src={featured.coverUrl} alt="" loading="lazy" />
                : <div className="ins-featured-placeholder" />}
            </div>
            <div className="ins-featured-body">
              <span className="badge-gold">{featured.category}</span>
              <h2 style={{ marginTop: 12, fontSize: 'clamp(20px,2.6vw,30px)', lineHeight: 1.25 }}>{featured.title}</h2>
              <p style={{ marginTop: 12, color: 'var(--muted)', lineHeight: 1.65, fontSize: 15 }}>{featured.excerpt}</p>
              <div className="article-meta" style={{ marginTop: 14 }}>
                <span>{featured.authorName ?? 'ENGELSTECH Editorial Team'}</span>
                <span>·</span>
                <span>{fmtDate(featured.publishedAt)}</span>
                <span>·</span>
                <span>{artReadingTime(featured.body)} min read</span>
              </div>
              <span className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex', pointerEvents: 'none' }}>Read article →</span>
            </div>
          </Link>
        </section>
      )}

      {/* Category explorer */}
      <section className="wrap" style={{ paddingTop: 44, paddingBottom: 4 }}>
        <div className="ins-cat-bar" role="group" aria-label="Filter by category">
          <button className={`ins-cat-btn${!category ? ' active' : ''}`} onClick={() => selectCat(null)}>
            All <span className="ins-cat-count">{allArticles?.length ?? 0}</span>
          </button>
          {INSIGHT_CATEGORIES.map((c) => (
            <button key={c} className={`ins-cat-btn${category === c ? ' active' : ''}`} onClick={() => selectCat(c)}>
              {c}{catCounts[c] ? <span className="ins-cat-count">{catCounts[c]}</span> : null}
            </button>
          ))}
        </div>
      </section>

      {/* Articles grid */}
      <section className="wrap section">
        {loading && <Loading />}
        {error && <ErrorNote message={error} />}
        {!loading && !error && filtered.length === 0 && (
          <p style={{ color: 'var(--muted)', paddingTop: 24 }}>
            {q ? 'No articles match that search.' : 'No articles in this category yet. Check back soon.'}
          </p>
        )}
        <div className="grid-3 ins-grid">
          {visible.map((a) => (
            <Link to={`/insights/${a.slug}`} key={a.id} className="article-card reveal">
              <div className="article-card-img">
                {a.coverUrl
                  ? <img src={a.coverUrl} alt="" loading="lazy" />
                  : <div className="article-card-placeholder" />}
              </div>
              <div className="article-card-body">
                <span className="article-card-cat">{a.category}</span>
                <h3 className="article-card-title">{a.title}</h3>
                <p className="article-card-excerpt">{a.excerpt}</p>
                <div className="article-meta">
                  <span>{fmtDate(a.publishedAt, 'short')}</span>
                  <span>·</span>
                  <span>{artReadingTime(a.body)} min read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {!showAll && grid.length > PAGE_SIZE && (
          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <button className="btn btn-secondary" onClick={() => setShowAll(true)}>
              Load more articles ({grid.length - PAGE_SIZE} remaining)
            </button>
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="newsletter-band dark hero-section">
        <div className="wrap">
          <p className="eyebrow">Stay informed</p>
          <h2 className="h2" style={{ maxWidth: 480, marginTop: 8 }}>Technology insights, delivered to your inbox.</h2>
          <p style={{ color: 'var(--on-dark-muted)', marginTop: 12, maxWidth: 440 }}>
            No spam. Articles on software, AI and technology for Ethiopian organizations.
          </p>
          <form className="newsletter-form" onSubmit={(e) => e.preventDefault()} style={{ marginTop: 24 }}>
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input id="nl-email" type="email" className="input" placeholder="your@email.com" />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </section>
    </>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const { data: a, error } = useApi<Article>(`/public/articles/${slug}`);
  const { data: allArticles } = useApi<Article[]>('/public/articles');

  const related = useMemo(
    () => (allArticles ?? []).filter((r) => r.slug !== slug && r.category === a?.category).slice(0, 3),
    [allArticles, slug, a?.category],
  );

  const toc = useMemo(() => {
    if (!a) return [] as { heading: string; idx: number }[];
    const result: { heading: string; idx: number }[] = [];
    a.body.split('\n\n').forEach((block, i) => {
      if (block.startsWith('## ')) result.push({ heading: block.slice(3), idx: i });
    });
    return result;
  }, [a]);

  const rt = a ? artReadingTime(a.body) : null;

  useEffect(() => {
    if (!a) return;
    document.title = `${a.title} | ENGELSTECH`;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.content = a.excerpt;
    return () => { document.title = 'ENGELSTECH'; };
  }, [a]);

  useEffect(() => {
    if (!a) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'article-jsonld';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.title,
      description: a.excerpt,
      datePublished: a.publishedAt,
      author: { '@type': 'Organization', name: a.authorName ?? 'ENGELSTECH Editorial Team' },
      publisher: { '@type': 'Organization', name: 'ENGELSTECH PLC' },
    });
    document.head.appendChild(script);
    return () => { document.getElementById('article-jsonld')?.remove(); };
  }, [a]);

  return (
    <>
      {/* Article hero */}
      <section className="art-hero dark hero-section">
        <Header />
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/" className="breadcrumb-item">Home</Link>
            <span className="breadcrumb-sep" aria-hidden>›</span>
            <Link to="/insights" className="breadcrumb-item">Insights</Link>
            {a && (
              <>
                <span className="breadcrumb-sep" aria-hidden>›</span>
                <Link to={`/insights?category=${encodeURIComponent(a.category)}`} className="breadcrumb-item">{a.category}</Link>
              </>
            )}
          </nav>
          {a && <span className="badge-gold" style={{ marginTop: 20, display: 'inline-block' }}>{a.category}</span>}
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 820 }}>{a?.title ?? '…'}</h1>
          {a && (
            <div className="article-meta" style={{ marginTop: 16 }}>
              <span>{a.authorName ?? 'ENGELSTECH Editorial Team'}</span>
              <span>·</span>
              <span>{fmtDate(a.publishedAt)}</span>
              {rt && <><span>·</span><span>{rt} min read</span></>}
            </div>
          )}
        </div>
      </section>

      {error && <div className="wrap section"><ErrorNote message={error} /></div>}

      {a && (
        <div className="wrap section art-layout">
          {/* Main content */}
          <article className="art-content">
            {a.coverUrl && <img src={a.coverUrl} alt="" className="art-cover" />}
            <div className="prose">{renderArticleBody(a.body)}</div>

            {/* Social share */}
            <div className="art-share">
              <p className="eyebrow" style={{ fontSize: 12 }}>Share this article</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-secondary" style={{ fontSize: 13, padding: '8px 18px' }}
                >LinkedIn</a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(a.title)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-secondary" style={{ fontSize: 13, padding: '8px 18px' }}
                >Telegram</a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(a.title)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-secondary" style={{ fontSize: 13, padding: '8px 18px' }}
                >X / Twitter</a>
              </div>
            </div>

            <Link to="/insights" className="btn btn-secondary" style={{ marginTop: 32, display: 'inline-flex' }}>← Back to Insights</Link>
          </article>

          {/* Sidebar */}
          <aside className="art-sidebar">
            {/* Table of contents */}
            {toc.length > 0 && (
              <div className="art-toc glass-card">
                <p className="eyebrow" style={{ fontSize: 11, marginBottom: 14 }}>In this article</p>
                <nav>
                  {toc.map(({ heading, idx }) => (
                    <a key={idx} href={`#section-${idx}`} className="art-toc-item">{heading}</a>
                  ))}
                </nav>
              </div>
            )}

            {/* Related articles */}
            {related.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <p className="eyebrow" style={{ fontSize: 11, marginBottom: 14 }}>Related articles</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {related.map((r) => (
                    <Link to={`/insights/${r.slug}`} key={r.id} className="related-card">
                      <span className="article-card-cat" style={{ fontSize: 11 }}>{r.category}</span>
                      <p style={{ marginTop: 6, fontWeight: 600, fontSize: 14, lineHeight: 1.4, color: 'var(--ink)' }}>{r.title}</p>
                      <p style={{ marginTop: 4, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
                        {r.excerpt.length > 90 ? `${r.excerpt.slice(0, 90)}…` : r.excerpt}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="dark-card art-cta-box">
              <p className="eyebrow" style={{ fontSize: 11 }}>Work with us</p>
              <p style={{ marginTop: 8, fontWeight: 600, fontSize: 15 }}>Ready to build something for your organization?</p>
              <p style={{ marginTop: 8, fontSize: 14, color: 'var(--on-dark-muted)', lineHeight: 1.5 }}>
                Free first consultation and site visit. No commitment required.
              </p>
              <Link to="/contact" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Get in touch</Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

/* ─── About helpers ─────────────────────────────────────── */

function useCountUp(end: number, duration = 1600) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        const frames = Math.round(duration / 16);
        let frame = 0;
        const timer = setInterval(() => {
          frame++;
          const progress = frame / frames;
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.round(eased * end));
          if (frame >= frames) clearInterval(timer);
        }, 16);
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);
  return { count, ref };
}

function StatCounter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const { count, ref } = useCountUp(value);
  return (
    <div className="about-stat">
      <span className="about-stat-num" ref={ref as React.RefObject<HTMLSpanElement>}>
        {count}<span className="about-stat-suf">{suffix}</span>
      </span>
      <span className="about-stat-label">{label}</span>
    </div>
  );
}

function TeamMarquee() {
  const cards = LEADERSHIP.map(([name, role]) => ({ name, role }));
  const triple = [...cards, ...cards, ...cards];
  return (
    <section className="team-marquee-section">
      <div className="wrap">
        <p className="eyebrow" style={{ color: 'var(--blue-light)' }}>Leadership and team</p>
        <h2 className="h2" style={{ color: '#fff', marginTop: 0, maxWidth: 640 }}>
          The people behind the systems.
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', maxWidth: 480, marginTop: 12, marginBottom: 0 }}>
          A core leadership team supported by developers, engineers and designers working across
          software, hardware and networks.
        </p>
      </div>
      <div className="team-marquee-outer">
        <div className="team-marquee-track">
          {triple.map((m, i) => (
            <div key={i} className="team-card">
              <div className="team-avatar">
                {m.name.split(' ').map((w) => w[0]).join('')}
              </div>
              <div className="team-card-name">{m.name}</div>
              <div className="team-card-role">{m.role}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── About, careers, contact ──────────────────────────── */

export function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About EngelsTech" title="A licensed Ethiopian software and IT company, based in Hawassa." />

      {/* ── The Story Behind EngelsTech ── */}
      <section className="wrap section">
        <p className="eyebrow">The story behind EngelsTech</p>
        <h2 className="h2" style={{ maxWidth: 760 }}>Our name, our calling.</h2>
        <div className="split" style={{ marginTop: 36, alignItems: 'start', gap: 32 }}>
          <div>
            <p className="lead" style={{ color: 'var(--ink)' }}>
              Just as a messenger carries a word faithfully — without changing it, without delay, without corruption —
              Engelstech carries your organization's work from paper and manual process into honest, reliable digital systems.
              We start early. We work with integrity. We build technology that serves people the way a trustworthy messenger
              serves the one who sent them: quickly, humbly, and truthfully.
            </p>
          </div>
          <div className="story-dark-card" style={{ flex: '1 1 320px' }}>
            <p className="eyebrow" style={{ color: 'var(--on-dark-muted)', marginBottom: 12 }}>የስማችን ምንጭ</p>
            <p lang="am" style={{ lineHeight: 1.75 }}>
              መልአክ የተላከውን መልእክት ሳይለውጥ፣ ሳይዘገይ፣ በታማኝነት እንደሚያደርስ፣ ኤንግልስቴክም የድርጅትዎን ስራ
              ከወረቀትና ከእጅ ስራ ወደ ታማኝ እና አስተማማኝ ዲጂታል ሲስተም ያደርሳል። በማለዳ እንጀምራለን። በንጽህና እንሰራለን።
              ልክ እንደ ታማኝ መልእክተኛ በፍጥነት፣ በትህትና፣ በእውነት ሰውን የሚያገለግል ቴክኖሎጂ እንገነባለን።
            </p>
          </div>
        </div>
      </section>

      {/* ── Vision & Mission ── */}
      <section className="bg-soft">
        <div className="wrap section">
          <div className="split" style={{ alignItems: 'start', gap: 24 }}>
            <div className="card" style={{ flex: '1 1 320px' }}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Vision — Where we're headed</p>
              <h3 style={{ fontSize: 20, marginTop: 0, lineHeight: 1.4 }}>To become a leading technology company in Ethiopia and Africa.</h3>
              <p style={{ marginTop: 12 }}>Delivering innovative, reliable and scalable digital solutions that transform how organizations operate.</p>
            </div>
            <div className="card" style={{ flex: '1 1 320px' }}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Mission — What drives us</p>
              <h3 style={{ fontSize: 20, marginTop: 0, lineHeight: 1.4 }}>To empower organizations through modern technology.</h3>
              <p style={{ marginTop: 12 }}>Efficient software systems and exceptional IT consultancy — carried out with the honesty and faithfulness of a trusted messenger.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core Values ── */}
      <section className="wrap section">
        <p className="eyebrow">Core values</p>
        <h2 className="h2" style={{ marginTop: 0, maxWidth: 640 }}>The principles we build everything on.</h2>
        <div className="grid-4" style={{ marginTop: 36 }}>
          {CORE_VALUES.map(([am, en, detail]) => (
            <div className="card" key={en} style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 18, margin: 0 }}>{en}</h3>
                {am && <span lang="am" style={{ fontSize: 16, color: 'var(--blue)', fontWeight: 600 }}>{am}</span>}
              </div>
              <p style={{ fontSize: 14, margin: 0 }}>{detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Just Facts: animated stats ── */}
      <section className="about-stats-section">
        <div className="wrap">
          <p className="eyebrow" style={{ color: 'var(--blue-light)' }}>Just facts</p>
          <h2 className="h2" style={{ color: '#fff', marginTop: 0, maxWidth: 560 }}>
            Built differently, proven by numbers.
          </h2>
          <div className="about-stats-grid">
            <StatCounter value={10}  suffix="+"  label="Years in business" />
            <StatCounter value={5}   suffix="+"  label="Health facilities powered" />
            <StatCounter value={6}   suffix=""   label="Industries served" />
            <StatCounter value={98}  suffix="%"  label="Client retention rate" />
          </div>
        </div>
      </section>

      {/* ── Leadership & Team: horizontal marquee ── */}
      <TeamMarquee />

      {/* ── Why choose us ── */}
      <section className="wrap section">
        <h2 className="h2" style={{ marginTop: 0 }}>Why organizations choose us</h2>
        <div className="grid-3" style={{ marginTop: 32 }}>
          {WHYS.map(([title, body]) => <div className="card" key={title}><h3 style={{ fontSize: 19 }}>{title}</h3><p>{body}</p></div>)}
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
