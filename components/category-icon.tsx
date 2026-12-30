// Iconografía de categorías y colecciones (SVG inline, consistente con Lucide).
const ICONS: Record<string, React.ReactNode> = {
  pwa: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M10 18h4" /></>,
  web: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 4 5.6 4 9s-1.5 6.4-4 9c-2.5-2.6-4-5.6-4-9s1.5-6.4 4-9z" /></>,
  ai: <><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1" /><circle cx="12" cy="12" r="3.2" /></>,
  saas: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 13h6" /></>,
  oss: <><path d="M9 19c-4.3 1.4-5-2-7-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C5.5 2.8 4.4 3.1 4.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 3 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" /></>,
  dev: <><path d="m8 8-5 4 5 4m8-8 5 4-5 4M13.5 5l-3 14" /></>,
  browser: <><circle cx="12" cy="12" r="9" /><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" /></>,
  nocode: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m8 10 3 2-3 2m5 2h3" /></>,
  prod: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h5" /></>,
  games: <><path d="M6 9h4m-2-2v4m7 1h.01M17 8h.01" /><rect x="2" y="6" width="20" height="12" rx="4" /></>,
  bolt: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />,
  palette: <><circle cx="12" cy="12" r="9" /><circle cx="8.5" cy="10.5" r="1" /><circle cx="12" cy="7.5" r="1" /><circle cx="15.5" cy="10.5" r="1" /><path d="M12 21a2.4 2.4 0 0 0 2.4-2.4c0-1.3-1-2.1-2.4-2.1" /></>,
  sparkles: <><path d="M12 4v4m0 8v4m-8-8h4m8 0h4M6.3 6.3l2.8 2.8m5.8 5.8 2.8 2.8m0-11.4-2.8 2.8M9.1 14.9l-2.8 2.8" /></>,
  code: <><path d="m8 8-5 4 5 4m8-8 5 4-5 4" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 5h18" /></>,
  download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></>,
};

export function CategoryIcon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name] ?? ICONS.web}
    </svg>
  );
}
