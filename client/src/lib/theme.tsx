import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'midnight' | 'slate';

/** Visible config for the theme selector UI. */
export const THEMES: { id: Theme; label: string; dotBg: string; dotAccent: string }[] = [
  { id: 'light',    label: 'Light',    dotBg: '#f5f8fc', dotAccent: '#1d89e4' },
  { id: 'dark',     label: 'Dark',     dotBg: '#07152b', dotAccent: '#1d89e4' },
  { id: 'midnight', label: 'Midnight', dotBg: '#010811', dotAccent: '#38bdf8' },
  { id: 'slate',    label: 'Slate',    dotBg: '#0e1826', dotAccent: '#60adf0' },
];

const VALID: Set<string> = new Set(THEMES.map((t) => t.id));

function readSaved(): Theme | null {
  try {
    const v = localStorage.getItem('et-theme');
    return v && VALID.has(v) ? (v as Theme) : null;
  } catch { return null; }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('et-theme', theme); } catch { /* ignore */ }
}

/** Light / dark / midnight / slate theme. First visit follows the OS; manual choice is remembered. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = readSaved();
    if (saved) return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => { applyTheme(theme); }, [theme]);

  // Follow OS setting changes only when the user has not set a manual preference.
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = () => {
      if (readSaved()) return;
      setThemeState(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggle = () => setThemeState((t) => (t === 'dark' ? 'light' : 'dark'));

  return { theme, setTheme, toggle };
}

/** True when the visitor asked their device for less motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}
