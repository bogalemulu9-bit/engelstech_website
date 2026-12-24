/** Line icons used across the site. Add a new one by adding its SVG path here. */
const PATHS: Record<string, string> = {
  code: 'M8 6l-6 6 6 6M16 6l6 6-6 6',
  web: 'M3 4h18v14H3zM3 8h18M7 21h10',
  phone: 'M7 2h10v20H7zM11 18h2',
  ai: 'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z',
  cloud: 'M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  plug: 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4',
  bulb: 'M12 3a6 6 0 016 6c0 3-2 4-2 6H8c0-2-2-3-2-6a6 6 0 016-6zM9 19h6M10 22h4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5.5',
  cart: 'M3 4h2l2.5 11h11L21 7H6.2M9 20h.01M17 20h.01',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9h4.5a2 2 0 0 1 0 4H10a2 2 0 0 0 0 4h5M12 6v2M12 16v2',
  card: 'M2 6h20v12H2zM2 10h20M6 15h4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2M17 7l1.5-1.5M5.5 18.5L7 17M17 17l1.5 1.5M5.5 5.5L7 7',
  bank: 'M3 9l9-6 9 6M5 9v9M10 9v9M14 9v9M19 9v9M3 21h18',
  hospital: 'M3 21V7l9-4 9 4v14M9 21v-6h6v6M11 10h2M12 9v4',
  micro: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 19v3M8 22h8',
  heart: 'M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11zM9 11h6M12 8v6',
  school: 'M2 8l10-5 10 5-10 5zM6 10v6c3 2 9 2 12 0v-6',
  gov: 'M4 21h16M6 18V10M10 18V10M14 18V10M18 18V10M3 10l9-6 9 6z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  store: 'M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6',
  factory: 'M3 21V10l6 4V10l6 4V6l6 3v12zM7 17h2M13 17h2',
  bed: 'M3 18V7M3 13h18v5M7 13V10h5v3M21 18v-5',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  mail: 'M3 6h18v12H3zM3 6l9 7 9-7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  menu: 'M4 7h16M4 12h16M4 17h10',
  close: 'M6 6l12 12M18 6L6 18',
  briefcase: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  whatsapp: 'M3 21l1.6-4.6A8.5 8.5 0 1 1 7.6 19.4zM9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2 1.8.8-.3 1.6c-3.6.4-7.7-3.7-7.3-7.3l1.6-.3.8 1.8z',
  pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
};

export function Icon({ name, size = 22, stroke = 2, className }: { name: string; size?: number; stroke?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={PATHS[name] ?? PATHS.gear} />
    </svg>
  );
}
