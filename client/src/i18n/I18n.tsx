import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en } from './en';
import { am } from './am';

/**
 * English / Amharic switch for the website's fixed text (menus, buttons, headings).
 * Content from the database (products, projects…) can carry its own translations later.
 * To add Sidaamu Afoo: copy am.ts to sid.ts, translate, and add it to DICTS below.
 */
export type Lang = 'en' | 'am';
export type Dict = typeof en;
const DICTS: Record<Lang, Dict> = { en, am };

const I18nContext = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({
  lang: 'en',
  t: en,
  setLang: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem('et-lang') as Lang) || 'en';
    } catch {
      return 'en';
    }
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('et-lang', lang);
    } catch {
      /* private mode: ignore */
    }
  }, [lang]);
  return <I18nContext.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
