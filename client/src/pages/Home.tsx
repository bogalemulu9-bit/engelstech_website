import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Dots, Header } from '../components/Layout';
import { Icon } from '../components/Icon';
import { ErrorNote, IdeaCard, Loading, ProductCard, ProjectCard, SmallProductCard } from '../components/Cards';
import { useI18n } from '../i18n/I18n';
import { api, useApi } from '../lib/api';
import { useReducedMotion } from '../lib/theme';
import { CONTACT } from '../lib/contact';
import { CATEGORY_LABEL, type HomeData } from '../lib/types';
import { AI_CAPS, INSIGHT_CATEGORIES, MARQUEE, SHOWROOM_DEMO, STATS, STEPS, TECH, VALUES, WHYS } from '../content/static';

/* ─── Hero ───────────────────────────────────────────────── */

function Hero() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [word, setWord] = useState(0);
  const [tab, setTab] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const a = setInterval(() => setWord((w) => (w + 1) % t.hero.words.length), 2400);
    const b = setInterval(() => !manual && setTab((x) => (x + 1) % SHOWROOM_DEMO.length), 5000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [reduced, manual, t.hero.words.length]);

  const demo = SHOWROOM_DEMO[tab];
  const path = 'M-20 820 C 380 840, 600 780, 700 640 S 820 170, 1460 110';

  return (
    <section className="dark">
      <Dots id="dots-hero" />
      <svg className="hero-lines" viewBox="0 0 1440 860" preserveAspectRatio="none" aria-hidden="true">
        <path className="path-draw" d={path} fill="none" stroke="#1D89E4" strokeWidth="2" strokeOpacity="0.45" />
        <path className="path-travel" d={path} fill="none" stroke="#9FD0FA" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <Header />
      <div className="wrap hero-grid">
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="live-dot" />{t.hero.eyebrow}</p>
          <h1 className="h1" style={{ marginTop: 22 }}>
            {t.hero.title} <span style={{ color: 'var(--blue)' }}>{t.hero.words[word]}</span>
            <span className="caret" aria-hidden="true" />
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px 16px', marginTop: 26 }}>
            <p lang="am" className="slogan-am">እንደ ተላከ መልአክ</p>
            <p style={{ margin: 0, fontSize: 17, color: 'var(--tint)' }}>{t.hero.sloganEn}</p>
          </div>
          <p className="lead" style={{ marginTop: 22, maxWidth: 560 }}>{t.hero.lead}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}>
            <Link to="/products" className="btn btn-primary">{t.hero.explore} <span className="arrow" aria-hidden="true">→</span></Link>
            <Link to="/contact?type=DEMO" className="btn btn-ghost">{t.hero.demo}</Link>
          </div>
        </div>

        <div className="device">
          <div className="chip" style={{ top: -20, left: -26 }}><span lang="am" style={{ width: 26, height: 26, borderRadius: 8, background: '#E3F0FC', color: '#1D6FB8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>ዓ</span> Ethiopian calendar</div>
          <div className="chip" style={{ top: '42%', right: -28, animationDelay: '-1.6s' }}><span className="live-dot" /> Telebirr · CBE Birr ready</div>
          <div className="chip" style={{ bottom: -22, left: '14%', animationDelay: '-3.2s' }}><span lang="am">አማርኛ</span> / English</div>
          <div className="device-frame">
            <div className="device-bar">
              <div className="traffic" aria-hidden="true"><span style={{ background: '#FF6B6B' }} /><span style={{ background: '#FFC24B' }} /><span style={{ background: '#34D399' }} /></div>
              <div className="tabs" role="tablist" aria-label="Choose a product">
                {SHOWROOM_DEMO.map((d, i) => (
                  <button key={d.label} role="tab" aria-selected={i === tab} onClick={() => { setTab(i); setManual(true); }}>{d.label}</button>
                ))}
              </div>
            </div>
            <div className="screen">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div><p className="kicker">{demo.kicker}</p><p className="title">{demo.title}</p></div>
                <span className="sample-pill">{t.common.sample}</span>
              </div>
              <div className="kpis">
                {demo.kpis.map(([l, v]) => <div className="kpi" key={l}><p>{l}</p><strong>{v}</strong></div>)}
              </div>
              <div className="screen-row">
                <div className="panel">
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#4A5568' }}>{demo.chart}</p>
                  <div className="bars" key={tab}>
                    {demo.bars.map((h, i) => (
                      <span key={i} className={i === demo.bars.length - 2 ? 'hi' : ''} style={{ height: `${h}%`, animationDelay: `${i * 0.06}s` }} />
                    ))}
                  </div>
                </div>
                <div className="panel" style={{ padding: '4px 12px' }}>
                  {demo.rows.map(([a, c]) => <div className="act-row" key={a}><b>{a}</b><span>{c}</span></div>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Numbers that count up ──────────────────────────────── */

function useCountUp(target: number, run: boolean) {
  const [n, setN] = useState(target);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1600);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return n;
}

function Stats({ projectCount }: { projectCount: number }) {
  const { t } = useI18n();
  const run = !useReducedMotion();
  const items = [
    [useCountUp(STATS.years, run), '+', t.stats.years],
    [useCountUp(STATS.healthFacilities, run), '', t.stats.health],
    [useCountUp(projectCount, run), '', t.stats.projects],
    [useCountUp(STATS.industries, run), '', t.stats.industries],
  ] as const;
  return (
    <section className="bg-soft" style={{ borderBottom: '1px solid var(--line)' }}>
      <div className="wrap stats">
        {items.map(([n, plus, label], i) => (
          <div className="stat reveal" key={i}>
            <strong>{n}{plus}{i === 0 && <small> yrs</small>}</strong>
            <p>{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────── */

export default function Home() {
  const { t } = useI18n();
  const { data, error, loading } = useApi<HomeData>('/public/home');
  const [cat, setCat] = useState('all');

  const featured = data?.products.filter((p) => p.featured) ?? [];
  const more = data?.products.filter((p) => !p.featured) ?? [];
  const cats = ['all', ...Array.from(new Set(featured.map((p) => p.category)))];
  const core = data?.services.find((s) => s.core);
  const services = data?.services.filter((s) => !s.core) ?? [];

  return (
    <>
      <Hero />

      <div className="marquee-band" aria-label="Industries we serve">
        <div className="marquee">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} aria-hidden={i >= MARQUEE.length}>
              {m}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0L10 5L5 10L0 5Z" fill="#1D89E4" /></svg>
            </span>
          ))}
        </div>
      </div>

      {loading && <Loading />}
      {error && <ErrorNote message={`Could not load content: ${error}`} />}

      {data && (
        <>
          <Stats projectCount={data.stats.projectCount} />

          {/* Product showroom */}
          <section className="wrap section" id="products">
            <div className="section-head reveal">
              <div><p className="eyebrow">{t.sections.showroom}</p><h2 className="h2">{t.sections.showroomTitle}</h2></div>
              <Link to="/portfolio" className="more">{t.sections.allProjects} →</Link>
            </div>
            <div role="group" aria-label="Filter products" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 30 }}>
              {cats.map((c) => (
                <button key={c} className="filter" aria-pressed={cat === c} onClick={() => setCat(c)}>
                  {c === 'all' ? t.common.all : CATEGORY_LABEL[c] ?? c}
                </button>
              ))}
            </div>
            <div className="grid-2" style={{ gap: 24, marginTop: 28 }}>
              {featured.filter((p) => cat === 'all' || p.category === cat).map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
            {more.length > 0 && (
              <div style={{ marginTop: 48 }}>
                <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{t.sections.moreProducts}</h3>
                <div className="grid-3" style={{ marginTop: 20 }}>{more.map((p) => <SmallProductCard key={p.id} p={p} />)}</div>
              </div>
            )}
          </section>

          {/* Services bento */}
          <section className="bg-soft" id="services">
            <div className="wrap section">
              <div className="section-head reveal">
                <div><p className="eyebrow">{t.sections.services}</p><h2 className="h2">{t.sections.servicesTitle}</h2></div>
                <Link to="/services" className="more">{t.sections.allServices} →</Link>
              </div>
              <div className="bento" style={{ marginTop: 44 }}>
                {core && (
                  <Link to="/services" className="card core-card span2 row2 reveal">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="icon-tile"><Icon name="code" /></div>
                      <span className="eyebrow" style={{ color: 'var(--blue-light)' }}>Core service</span>
                    </div>
                    <h3 style={{ marginTop: 20, fontSize: 'clamp(24px, 2.4vw, 30px)' }}>{core.title}</h3>
                    <p style={{ maxWidth: 480 }}>{core.body}</p>
                    <div className="terminal" style={{ marginTop: 'auto' }} aria-hidden="true">
                      <div><span className="ps">$</span> engelstech new --client "Your company"</div>
                      <div><span className="ok">✓</span> Requirements understood</div>
                      <div><span className="ok">✓</span> Design approved by you</div>
                      <div><span className="ok">✓</span> Built in Amharic and English</div>
                      <div><span className="ok">✓</span> Telebirr and CBE Birr connected</div>
                      <div><span className="ps">$</span> deploy --support yearly<span className="caret" style={{ height: 14, width: 8 }} /></div>
                    </div>
                  </Link>
                )}
                {services.map((s) => (
                  <Link to="/services" className="card reveal" key={s.id} style={{ padding: 24 }}>
                    <div className="icon-tile"><Icon name={s.icon} /></div>
                    <h3 style={{ marginTop: 16, fontSize: 19 }}>{s.title}</h3>
                    <p style={{ fontSize: 14 }}>{s.body}</p>
                  </Link>
                ))}
              </div>
              <p className="reveal" style={{ margin: '24px 0 0', fontSize: 15, color: 'var(--muted)' }}>
                Also: domain registration, business email (info@yourcompany), Outlook setup, computer supply and repair, CCTV, proposals and reports.
              </p>
            </div>
          </section>

          {/* Messenger's path */}
          <section className="wrap section">
            <div className="reveal" style={{ maxWidth: 760 }}><p className="eyebrow">{t.sections.path}</p><h2 className="h2">{t.sections.pathTitle}</h2></div>
            <div className="steps">
              <div className="steps-line" aria-hidden="true"><div className="fill" /></div>
              {STEPS.map(([title, body], i) => (
                <div className="reveal" key={title}>
                  <div className={`step-num${i === STEPS.length - 1 ? ' last' : ''}`}>0{i + 1}</div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* AI & Innovation */}
          <section className="dark" id="ai">
            <Dots id="dots-ai" />
            <div className="wrap section" style={{ position: 'relative' }}>
              <div className="split">
                <div className="reveal" style={{ minWidth: 0 }}>
                  <p className="eyebrow">{t.sections.ai}</p>
                  <h2 className="h2">{t.sections.aiTitle}</h2>
                  <p className="lead" style={{ marginTop: 18 }}>{t.sections.aiLead}</p>
                  <div style={{ display: 'grid', gap: 14, marginTop: 28 }}>
                    {AI_CAPS.map(([icon, title, body]) => (
                      <div className="ai-cap" key={title}>
                        <div className="icon-tile"><Icon name={icon} size={20} /></div>
                        <div><b>{title}</b><p>{body}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="reveal" style={{ minWidth: 0 }}>
                  <div className="chat-demo">
                    <div className="chat-head">
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="ai" size={20} /></div>
                      <div><b style={{ fontSize: 15 }}>EngelsTech Assistant</b><p style={{ margin: '2px 0 0', fontSize: 12, color: '#11643A', fontWeight: 700 }}>● English and Amharic</p></div>
                      <span className="sample-pill" style={{ marginLeft: 'auto' }}>Example chat</span>
                    </div>
                    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div className="bubble me">ሰላም! Do you build systems for SACCOs?</div>
                      <div className="bubble bot" style={{ animationDelay: '.4s' }}>Yes. Our SACCO Management System covers members, savings, microloans, share registration and a virtual passbook. Would you like a demo?</div>
                      <div className="bubble me" style={{ animationDelay: '.8s' }}>Yes, please. How do I book one?</div>
                      <div className="bubble bot" style={{ animationDelay: '1.2s' }}>Tap “Request a demo” and our team will call you, or chat with a person on WhatsApp at {CONTACT.mainPhone}.</div>
                    </div>
                  </div>
                </div>
              </div>

              {data.ideas.length > 0 && (
                <>
                  <div className="section-head reveal" style={{ marginTop: 'clamp(64px, 8vw, 96px)' }}>
                    <div style={{ maxWidth: 760 }}>
                      <p className="eyebrow">{t.sections.lab}</p>
                      <h3 style={{ margin: '10px 0 0', fontSize: 'clamp(26px, 3vw, 36px)', lineHeight: 1.1, fontWeight: 800 }}>{t.sections.labTitle}</h3>
                    </div>
                    <Link to="/innovation" className="more">{t.sections.exploreLab} →</Link>
                  </div>
                  <div className="grid-3" style={{ marginTop: 32 }}>{data.ideas.map((i) => <IdeaCard key={i.id} idea={i} />)}</div>
                </>
              )}
            </div>
          </section>

          {/* Industries */}
          <section className="wrap section" id="industries">
            <div className="reveal" style={{ maxWidth: 760 }}><p className="eyebrow">{t.sections.industries}</p><h2 className="h2">{t.sections.industriesTitle}</h2></div>
            <div className="grid-3" style={{ marginTop: 44 }}>
              {data.industries.map((ind) => (
                <div className="card card-row reveal" key={ind.id} style={{ padding: 22 }}>
                  <div className="icon-tile"><Icon name={ind.icon} /></div>
                  <div><h3 style={{ fontSize: 17 }}>{ind.name}</h3><p style={{ fontSize: 14 }}>{ind.body}</p></div>
                </div>
              ))}
            </div>
          </section>

          {/* Featured projects */}
          {data.projects.length > 0 && (
            <section className="bg-soft">
              <div className="wrap section">
                <div className="section-head reveal">
                  <div><p className="eyebrow">{t.sections.projects}</p><h2 className="h2">{t.sections.projectsTitle}</h2></div>
                  <Link to="/portfolio" className="more">{t.sections.portfolio} →</Link>
                </div>
                <div className="grid-3" style={{ marginTop: 44 }}>{data.projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
              </div>
            </section>
          )}

          {/* Technology */}
          <section className="wrap section">
            <div className="reveal" style={{ maxWidth: 760 }}><p className="eyebrow">{t.sections.tech}</p><h2 className="h2">{t.sections.techTitle}</h2></div>
            <div className="grid-4" style={{ marginTop: 44, gap: 16 }}>
              {TECH.map(([group, items]) => (
                <div className="card hover reveal" key={group} style={{ padding: 22 }}>
                  <p className="eyebrow">{group}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                    {items.map((x) => <span className="pill" key={x}>{x}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Insights */}
          <Insights articles={data.articles} />

          {/* Why */}
          <section className="wrap section">
            <div className="reveal" style={{ maxWidth: 760 }}><p className="eyebrow">{t.sections.why}</p><h2 className="h2">{t.sections.whyTitle}</h2></div>
            <div className="grid-3" style={{ marginTop: 44 }}>
              {WHYS.map(([title, body], i) => (
                <div className="card reveal" key={title}>
                  <p style={{ margin: 0, fontSize: 40, fontWeight: 800, color: 'var(--tint)', lineHeight: 1 }}>0{i + 1}</p>
                  <h3 style={{ marginTop: 12, fontSize: 19 }}>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <Story />
      <CtaBand />
    </>
  );
}

function Insights({ articles }: { articles: HomeData['articles'] }) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function subscribe(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/public/subscribe', { method: 'POST', body: { email } });
      setMsg({ ok: true, text: 'Thank you! You are subscribed.' });
      setEmail('');
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  }
  return (
    <section className="bg-soft" id="insights">
      <div className="wrap section">
        <div className="section-head reveal">
          <div><p className="eyebrow">{t.sections.insights}</p><h2 className="h2">{t.sections.insightsTitle}</h2></div>
          <Link to="/insights" className="more">{t.sections.allArticles} →</Link>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 26 }}>
          {INSIGHT_CATEGORIES.map((c) => <Link key={c} to={`/insights?category=${encodeURIComponent(c)}`} className="pill">{c}</Link>)}
        </div>
        {articles.length > 0 ? (
          <div className="grid-3" style={{ marginTop: 28 }}>
            {articles.map((a) => (
              <Link to={`/insights/${a.slug}`} className="card reveal" key={a.id} style={{ padding: 0, overflow: 'hidden' }}>
                {a.coverUrl ? <img src={a.coverUrl} alt="" style={{ height: 160, width: '100%', objectFit: 'cover' }} loading="lazy" /> : <div style={{ height: 150, background: 'var(--navy)' }} />}
                <div style={{ padding: 22 }}>
                  <p className="eyebrow" style={{ fontSize: 12 }}>{a.category}</p>
                  <h3 style={{ marginTop: 8, fontSize: 19, lineHeight: 1.35 }}>{a.title}</h3>
                  <p style={{ fontSize: 14 }}>{a.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="reveal" style={{ marginTop: 28, color: 'var(--muted)' }}>{t.common.comingSoon}: our first articles on AI, digital transformation and cybersecurity.</p>
        )}
        <div className="card reveal" style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 320px', minWidth: 0 }}>
            <h3>Get technology updates</h3>
            <p>News, tips and EngelsTech announcements in your inbox. No spam.</p>
          </div>
          <form onSubmit={subscribe} style={{ flex: '1 1 380px', display: 'flex', gap: 10, flexWrap: 'wrap', minWidth: 0 }}>
            <label htmlFor="news-email" className="sr-only">Email address</label>
            <input id="news-email" type="email" required className="input" style={{ flex: 1, minWidth: 0 }} placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-primary">Subscribe</button>
            {msg && <p role="status" className={`notice ${msg.ok ? 'ok' : 'err'}`} style={{ width: '100%', margin: 0 }}>{msg.text}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

export function Story() {
  const { t } = useI18n();
  return (
    <section style={{ position: 'relative', overflow: 'hidden' }}>
      <p lang="am" className="watermark" aria-hidden="true">መልአክ</p>
      <div className="wrap section split" style={{ position: 'relative' }}>
        <div className="reveal" style={{ minWidth: 0 }}>
          <p className="eyebrow">{t.sections.story}</p>
          <h2 className="h2">{t.sections.storyTitle}</h2>
          <p className="lead" style={{ marginTop: 22 }}>{t.sections.storyBody}</p>
        </div>
        <div className="card reveal" style={{ padding: 'clamp(24px, 3vw, 40px)', boxShadow: 'var(--shadow)' }}>
          <p lang="am" style={{ margin: 0, fontSize: 18, lineHeight: 1.9, color: 'var(--ink)' }}>
            መልአክ የተላከውን መልእክት ሳይለውጥ፣ ሳይዘገይ፣ በታማኝነት እንደሚያደርስ፣ ኤንጅልስቴክም የድርጅትዎን ስራ ከወረቀትና ከእጅ ስራ ወደ ታማኝ እና አስተማማኝ ዲጂታል ሲስተም ያደርሳል።
          </p>
          <div className="grid-2" style={{ gap: 10, marginTop: 24 }}>
            {VALUES.map(([am, en]) => <div className="value-tile" key={en}><b lang="am">{am}</b><span>{en}</span></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  const { t } = useI18n();
  return (
    <>
      <section className="wrap" style={{ paddingBottom: 32 }}>
        <div className="cta reveal">
          <svg aria-hidden="true" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
            <defs><pattern id="et-tibeb" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 4L40 22L22 40L4 22Z" fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="1.5" /><circle cx="22" cy="22" r="3" fill="#fff" fillOpacity="0.12" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#et-tibeb)" />
          </svg>
          <div style={{ position: 'relative', flex: '1 1 420px', minWidth: 0 }}>
            <h2>{t.cta.title}</h2>
            <p>{t.cta.body}</p>
          </div>
          <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/contact?type=DEMO" className="btn btn-light">{t.cta.demo} <span className="arrow" aria-hidden="true">→</span></Link>
            <Link to="/contact?type=QUOTE" className="btn btn-navy">{t.cta.quote}</Link>
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="btn btn-navy">WhatsApp {CONTACT.mainPhone}</a>
          </div>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: 'clamp(64px, 9vw, 112px)' }}>
        <div className="card reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="card-row" style={{ flex: '1 1 380px', minWidth: 0, alignItems: 'center' }}>
            <div className="icon-tile"><Icon name="briefcase" /></div>
            <div><h3>Careers at EngelsTech</h3><p style={{ marginTop: 4 }}>Vacancies, internships and a graduate program for young Ethiopian developers.</p></div>
          </div>
          <Link to="/careers" className="btn btn-navy">Submit your CV <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}
