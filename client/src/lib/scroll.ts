import { useEffect, useState } from 'react';
import type React from 'react';

/**
 * Adds 'visible' to every .reveal and .fill element as it enters the viewport.
 * Runs once on mount; a MutationObserver picks up elements added by dynamic renders.
 * Call this once in SiteLayout so it covers every page.
 */
export function useScrollReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -48px 0px' },
    );

    const scan = () => {
      document
        .querySelectorAll<Element>('.reveal:not(.visible), .fill:not(.visible)')
        .forEach((el) => io.observe(el));
    };

    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}

/** Scroll progress 0–100 for a progress bar at the top of the page. */
export function useScrollProgress(): number {
  const [p, setP] = useState(0);
  useEffect(() => {
    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      setP(Math.min(100, (scrollTop / Math.max(scrollHeight - clientHeight, 1)) * 100));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);
  return p;
}

/** Returns inline style for staggered reveal transitions on grid children. */
export function stagger(i: number, step = 0.08): React.CSSProperties {
  return { '--reveal-delay': `${i * step}s` } as React.CSSProperties;
}
