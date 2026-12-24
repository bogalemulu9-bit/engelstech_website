import { useEffect, useRef, useState, type FormEvent, type JSX, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import logoWhite from '../assets/logo-white.png';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18n';
import { useTheme, THEMES } from '../lib/theme';
import { CONTACT } from '../lib/contact';
import { api, useApi } from '../lib/api';
import { useScrollProgress, useScrollReveal } from '../lib/scroll';

/** Navy dotted background used behind dark sections. */
export function Dots({ id }: { id: string }) {
  return (
    <svg className="dots-bg" aria-hidden="true">
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="#6FB4EE" fillOpacity="0.14" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Tibeb-inspired pattern band used on the footer. */
export function TibebBand() {
  return (
    <svg aria-hidden="true" width="100%" height="18" style={{ display: 'block' }}>
      <defs>
        <pattern id="et-band" width="36" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 9L9 0L18 9L9 18Z" fill="none" stroke="#1D89E4" strokeWidth="1.5" />
          <path d="M18 9h18" stroke="#1D89E4" strokeWidth="1.5" />
          <circle cx="27" cy="9" r="2" fill="#1D89E4" />
        </pattern>
      </defs>
      <rect width="100%" height="18" fill="url(#et-band)" />
    </svg>
  );
}

function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="icon-btn hide-sm theme-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Theme: ${current.label}. Click to change`}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`Theme: ${current.label}`}
      >
        <span
          style={{
            width: 18, height: 18, borderRadius: '50%',
            background: current.dotBg,
            border: `2.5px solid ${current.dotAccent}`,
            display: 'block', flexShrink: 0,
          }}
        />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Choose theme"
          className="theme-menu"
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="option"
              aria-selected={theme === t.id}
              onClick={() => { setTheme(t.id); setOpen(false); }}
              className={`theme-option${theme === t.id ? ' active' : ''}`}
            >
              <span
                className="theme-swatch"
                style={{ background: t.dotBg, border: `2px solid ${t.dotAccent}` }}
              />
              {t.label}
              {theme === t.id && <span className="theme-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location.pathname]);

  const links = [
    ['/services', t.nav.services],
    ['/products', t.nav.products],
    ['/#industries', t.nav.industries],
    ['/insights', t.nav.insights],
    ['/innovation', t.nav.ai],
    ['/about', t.nav.about],
    ['/careers', t.nav.careers],
  ] as const;

  return (
    <>
      <header className="wrap site-header">
        <Link to="/" className="logo" aria-label="EngelsTech home">
          <img src={logoWhite} alt="EngelsTech" width={186} height={36} />
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map(([to, label]) =>
            to.includes('#') ? <Link key={to} to={to}>{label}</Link> : <NavLink key={to} to={to}>{label}</NavLink>,
          )}
        </nav>
        <div className="header-tools">
          <Link to="/insights" className="icon-btn hide-sm" aria-label="Search articles">
            <Icon name="search" size={20} />
          </Link>
          <ThemeSelector />
          <div className="lang-switch" role="group" aria-label="Language">
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'am'} onClick={() => setLang('am')} lang="am">አማ</button>
          </div>
          <Link to="/contact" className="btn btn-light head-cta" style={{ padding: '11px 18px', fontSize: 15 }}>
            {t.nav.talk}
          </Link>
          <button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </header>
      <nav id="mobile-nav" className={`wrap mobile-menu${open ? ' open' : ''}`} aria-label="Mobile">
        {links.map(([to, label]) => (
          <Link key={to} to={to}>{label}</Link>
        ))}
        <Link to="/contact">{t.nav.contact}</Link>
        <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {THEMES.map((th) => (
            <button
              key={th.id}
              onClick={() => setTheme(th.id)}
              className="btn btn-sm"
              style={{
                background: theme === th.id ? th.dotAccent : 'rgba(255,255,255,0.08)',
                color: '#fff',
                border: `1px solid ${theme === th.id ? th.dotAccent : 'rgba(255,255,255,0.15)'}`,
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: th.dotBg, border: `1.5px solid ${th.dotAccent}`, flexShrink: 0 }} />
              {th.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}

/** Dark page header used by inner pages. */
export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <Dots id="dots-page" />
      <Header />
      <div className="wrap inner">
        <p className="eyebrow" style={{ color: 'var(--blue-light)' }}>{eyebrow}</p>
        <h1 className="h1" style={{ marginTop: 14, maxWidth: 900 }}>{title}</h1>
        {children}
      </div>
    </section>
  );
}

const SOCIAL_ICONS: Record<string, JSX.Element> = {
  Facebook: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
    </svg>
  ),
  Instagram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  ),
  LinkedIn: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  ),
  YouTube: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/>
    </svg>
  ),
  Twitter: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  TikTok: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.75a8.14 8.14 0 004.78 1.52V6.8a4.85 4.85 0 01-1.01-.11z"/>
    </svg>
  ),
  Telegram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  ),
  WhatsApp: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  ),
};

const ALL_SOCIAL_PLATFORMS = ['Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'Twitter', 'TikTok', 'Telegram', 'WhatsApp'] as const;

function Footer() {
  const { t } = useI18n();
  const { data: socialFromApi } = useApi<Record<string, string>>('/public/social');

  const socialLinks = socialFromApi ?? CONTACT.social;

  return (
    <footer className="site-footer">
      <TibebBand />
      <div className="wrap footer-grid">

        {/* Col 1 — Brand */}
        <div className="footer-brand">
          <img src={logoWhite} alt="EngelsTech" style={{ height: 30, width: 'auto' }} />
          <p lang="am" className="footer-slogan-am">እንደ ተላከ መልአክ</p>
          <p className="footer-tagline">Like a messenger sent — honest, fast, and true.</p>
          <div className="footer-social" role="list" aria-label="Social media">
            {ALL_SOCIAL_PLATFORMS.map((name) => {
              const url = socialLinks[name];
              const href = url || (name === 'WhatsApp' ? CONTACT.whatsapp : name === 'Telegram' ? CONTACT.telegram : null);
              return (
                <a
                  key={name}
                  href={href ?? '#'}
                  role="listitem"
                  target={href && href !== '#' ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={name}
                  className={`footer-social-icon${!href || href === '#' ? ' disabled' : ''}`}
                  onClick={!href || href === '#' ? (e) => e.preventDefault() : undefined}
                  title={href && href !== '#' ? name : `${name} — coming soon`}
                >
                  {SOCIAL_ICONS[name]}
                </a>
              );
            })}
          </div>
        </div>

        {/* Col 2 — Products */}
        <div className="footer-col">
          <h4>{t.footer.products}</h4>
          <ul>
            <li><Link to="/products/tena-lesew-hms">Hospital (HMS)</Link></li>
            <li><Link to="/products/sacco-management-system">SACCO system</Link></li>
            <li><Link to="/products">All products</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/innovation">Innovation Lab</Link></li>
          </ul>
        </div>

        {/* Col 3 — Company */}
        <div className="footer-col">
          <h4>{t.footer.company}</h4>
          <ul>
            <li><Link to="/about">{t.nav.about}</Link></li>
            <li><Link to="/portfolio">Portfolio</Link></li>
            <li><Link to="/insights">{t.nav.insights}</Link></li>
            <li><Link to="/careers">{t.nav.careers}</Link></li>
            <li><Link to="/contact">{t.nav.contact}</Link></li>
          </ul>
        </div>

        {/* Col 4 — Contact */}
        <div className="footer-col">
          <h4>{t.footer.contact}</h4>
          <ul>
            <li>
              <a href={`tel:+${CONTACT.mainPhoneIntl}`}>{CONTACT.mainPhone}</a>
              <span className="footer-contact-note">Calls · WhatsApp · Telegram</span>
            </li>
            <li><a href={`mailto:${CONTACT.emails.info}`}>{CONTACT.emails.info}</a></li>
            <li><a href={`mailto:${CONTACT.emails.support}`}>{CONTACT.emails.support}</a></li>
          </ul>
          <address className="footer-address">{CONTACT.address}</address>
        </div>

      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} {t.footer.rights}</span>
        <span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link> · <Link to="/admin">Staff</Link></span>
      </div>
    </footer>
  );
}

type Msg = { role: 'user' | 'assistant'; content: string };

function ChatWidget() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, open]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: 'user' as const, content: q }];
    setMsgs(next);
    setText('');
    setBusy(true);
    try {
      const r = await api<{ reply: string }>('/public/chat', { method: 'POST', body: { messages: next } });
      setMsgs([...next, { role: 'assistant', content: r.reply }]);
    } catch (err) {
      setMsgs([...next, { role: 'assistant', content: (err as Error).message }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="ai-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="ai" size={20} /> <span className="label">{t.chat.open}</span>
      </button>
      {open && (
        <div className="ai-panel" role="dialog" aria-modal="true" aria-label={t.chat.title}>
          <header>
            <b style={{ fontSize: 15 }}>{t.chat.title}</b>
            <button aria-label={t.chat.close} onClick={() => setOpen(false)} className="icon-btn" style={{ marginLeft: 'auto', width: 36, height: 36 }}>
              <Icon name="close" size={18} />
            </button>
          </header>
          <div className="msgs" aria-live="polite">
            <div className="bubble bot">{t.chat.hello}</div>
            {msgs.map((m, i) => (
              <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'bot'}`} style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
            ))}
            {busy && <div className="bubble bot">…</div>}
            <div ref={end} />
          </div>
          <form onSubmit={send}>
            <label htmlFor="chat-q" className="sr-only">{t.chat.placeholder}</label>
            <input id="chat-q" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.chat.placeholder} maxLength={1000} />
            <button className="btn btn-primary" style={{ padding: '0 16px' }} aria-label={t.chat.send} disabled={busy}>
              <Icon name="arrow" size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

/** Every public page: content, footer, AI chat and WhatsApp buttons. */
export function SiteLayout() {
  const { pathname, hash } = useLocation();
  const progress = useScrollProgress();
  useScrollReveal();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress / 100})` }}
        aria-hidden="true"
      />
      <a href="#main" className="skip-link">Skip to content</a>
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
      <a href={CONTACT.whatsapp} className="wa-btn" aria-label="Chat with EngelsTech on WhatsApp" target="_blank" rel="noreferrer">
        <Icon name="whatsapp" size={30} stroke={2} className="wa-icon" />
      </a>
    </>
  );
}
