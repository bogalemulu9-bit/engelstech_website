import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import logoWhite from '../assets/logo-white.png';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18n';
import { useTheme } from '../lib/theme';
import { CONTACT } from '../lib/contact';
import { api } from '../lib/api';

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

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  const links = [
    ['/products', t.nav.products],
    ['/services', t.nav.services],
    ['/#industries', t.nav.industries],
    ['/innovation', t.nav.ai],
    ['/insights', t.nav.insights],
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
          <button className="icon-btn hide-sm" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
          </button>
          <div className="lang-switch" role="group" aria-label="Language">
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'am'} onClick={() => setLang('am')} lang="am">አማ</button>
          </div>
          <Link to="/contact" className="btn btn-light head-cta" style={{ padding: '11px 18px', fontSize: 15 }}>
            {t.nav.talk}
          </Link>
          <button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </header>
      <nav className={`wrap mobile-menu${open ? ' open' : ''}`} aria-label="Mobile">
        {links.map(([to, label]) => (
          <Link key={to} to={to}>{label}</Link>
        ))}
        <Link to="/contact">{t.nav.contact}</Link>
        <button className="btn" onClick={toggle} style={{ marginTop: 12, background: '#1B3460', color: '#fff' }}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /> {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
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

function Footer() {
  const { t } = useI18n();
  const social = Object.entries(CONTACT.social).filter(([, url]) => url);
  return (
    <footer className="site-footer">
      <TibebBand />
      <div className="wrap footer-cols">
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <img src={logoWhite} alt="EngelsTech" style={{ height: 34, width: 'auto' }} />
          <p lang="am" className="slogan-am" style={{ fontSize: 20, marginTop: 18 }}>እንደ ተላከ መልአክ</p>
          <p style={{ margin: '6px 0 0', fontSize: 15 }}>Like a messenger sent — honest, fast, and true.</p>
          {social.length > 0 && (
            <div className="social" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
              {social.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>
              ))}
            </div>
          )}
        </div>
        <div style={{ flex: '0 1 170px' }}>
          <h4>{t.footer.products}</h4>
          <ul>
            <li><Link to="/products/tena-lesew-hms">Hospital (HMS)</Link></li>
            <li><Link to="/products/sacco-management-system">SACCO system</Link></li>
            <li><Link to="/products">All products</Link></li>
            <li><Link to="/services">Services</Link></li>
          </ul>
        </div>
        <div style={{ flex: '0 1 170px' }}>
          <h4>{t.footer.company}</h4>
          <ul>
            <li><Link to="/about">{t.nav.about}</Link></li>
            <li><Link to="/portfolio">Portfolio</Link></li>
            <li><Link to="/insights">{t.nav.insights}</Link></li>
            <li><Link to="/innovation">Innovation Lab</Link></li>
            <li><Link to="/careers">{t.nav.careers}</Link></li>
          </ul>
        </div>
        <div style={{ flex: '0 1 280px' }}>
          <h4>{t.footer.contact}</h4>
          <ul>
            <li><a href={`tel:+${CONTACT.mainPhoneIntl}`}>{CONTACT.mainPhone}</a> · calls, WhatsApp, Telegram</li>
            <li><a href="tel:+251911533764">{CONTACT.secondPhone}</a></li>
            <li><a href={`mailto:${CONTACT.emails.info}`}>{CONTACT.emails.info}</a></li>
            <li><a href={`mailto:${CONTACT.emails.support}`}>{CONTACT.emails.support}</a></li>
          </ul>
          <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.7 }}>{CONTACT.address}</p>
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
  useEffect(() => end.current?.scrollIntoView({ block: 'end' }), [msgs, open]);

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
        <div className="ai-panel" role="dialog" aria-label={t.chat.title}>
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
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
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
