import { useId } from 'react';
import type { CSSProperties } from 'react';

interface AngelWingsProps {
  className?: string;
  style?: CSSProperties;
}

export function AngelWings({ className, style }: AngelWingsProps) {
  const rawId = useId();
  const id = `aw${rawId.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <svg
      aria-hidden="true"
      role="presentation"
      viewBox="0 0 1200 500"
      className={`angel-wings${className ? ` ${className}` : ''}`}
      style={{ width: '100%', display: 'block', ...style }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-gL`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="25%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#1D89E4" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#1D89E4" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${id}-gR`} x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="25%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#1D89E4" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#1D89E4" stopOpacity="0.1" />
        </linearGradient>
        <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Left wing — 6 arcs spreading from base (600,500) */}
      <g className="aw-left">
        <path d="M600 500 C460 260 180 130 -10 170"   stroke={`url(#${id}-gL)`} strokeWidth="2"   strokeLinecap="round" filter={`url(#${id}-blur)`} />
        <path d="M600 500 C480 300 240 190 40 220"    stroke="#38bdf8"           strokeWidth="2"   strokeLinecap="round" strokeOpacity="0.65" filter={`url(#${id}-glow)`} />
        <path d="M600 500 C510 350 320 260 120 290"   stroke="#1D89E4"           strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
        <path d="M600 500 C530 390 390 320 230 340"   stroke="#38bdf8"           strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" filter={`url(#${id}-blur)`} />
        <path d="M600 500 C550 430 460 390 350 400"   stroke="#1D89E4"           strokeWidth="1"   strokeLinecap="round" strokeOpacity="0.3" />
        <path d="M600 500 C568 460 510 440 440 450"   stroke="#38bdf8"           strokeWidth="1"   strokeLinecap="round" strokeOpacity="0.2" />
        {/* Feather cross-strands */}
        <path d="M500 445 L460 465" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.28" strokeLinecap="round" />
        <path d="M460 420 L410 445" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.22" strokeLinecap="round" />
        <path d="M390 365 L340 395" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.18" strokeLinecap="round" />
        <path d="M310 300 L260 330" stroke="#38bdf8" strokeWidth="0.7" strokeOpacity="0.15" strokeLinecap="round" />
        <path d="M220 260 L170 290" stroke="#38bdf8" strokeWidth="0.6" strokeOpacity="0.12" strokeLinecap="round" />
      </g>

      {/* Right wing — mirror of left */}
      <g className="aw-right">
        <path d="M600 500 C740 260 1020 130 1210 170"  stroke={`url(#${id}-gR)`} strokeWidth="2"   strokeLinecap="round" filter={`url(#${id}-blur)`} />
        <path d="M600 500 C720 300 960 190 1160 220"   stroke="#38bdf8"           strokeWidth="2"   strokeLinecap="round" strokeOpacity="0.65" filter={`url(#${id}-glow)`} />
        <path d="M600 500 C690 350 880 260 1080 290"   stroke="#1D89E4"           strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
        <path d="M600 500 C670 390 810 320 970 340"    stroke="#38bdf8"           strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" filter={`url(#${id}-blur)`} />
        <path d="M600 500 C650 430 740 390 850 400"    stroke="#1D89E4"           strokeWidth="1"   strokeLinecap="round" strokeOpacity="0.3" />
        <path d="M600 500 C632 460 690 440 760 450"    stroke="#38bdf8"           strokeWidth="1"   strokeLinecap="round" strokeOpacity="0.2" />
        {/* Feather cross-strands */}
        <path d="M700 445 L740 465" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.28" strokeLinecap="round" />
        <path d="M740 420 L790 445" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.22" strokeLinecap="round" />
        <path d="M810 365 L860 395" stroke="#38bdf8" strokeWidth="0.8" strokeOpacity="0.18" strokeLinecap="round" />
        <path d="M890 300 L940 330" stroke="#38bdf8" strokeWidth="0.7" strokeOpacity="0.15" strokeLinecap="round" />
        <path d="M980 260 L1030 290" stroke="#38bdf8" strokeWidth="0.6" strokeOpacity="0.12" strokeLinecap="round" />
      </g>

      {/* Central core glow */}
      <circle cx="600" cy="500" r="10" fill="#1D89E4" fillOpacity="0.45" filter={`url(#${id}-blur)`} className="aw-core" />
      <circle cx="600" cy="500" r="4"  fill="#fff"     fillOpacity="0.85" />
      <circle cx="600" cy="500" r="28" fill="none"    stroke="#1D89E4" strokeOpacity="0.12" strokeWidth="1" className="aw-core" />
    </svg>
  );
}
