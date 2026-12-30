export function AppverseLogo({ size = 30, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 128 128" aria-hidden className="orbit-pulse">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset="0.55" stopColor="#4f7cff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="64" cy="64" r="34" fill="none" stroke="url(#logo-g)" strokeWidth="6" opacity="0.9" />
        <ellipse cx="64" cy="64" rx="52" ry="20" fill="none" stroke="url(#logo-g)" strokeWidth="3.5" opacity="0.55" transform="rotate(-18 64 64)" />
        <circle cx="64" cy="64" r="11" fill="url(#logo-g)" />
        <circle cx="97" cy="41" r="6" fill="#22d3ee" />
        <circle cx="30" cy="89" r="5" fill="#8b5cf6" />
      </svg>
      {withWordmark && (
        <span className="font-display text-lg font-extrabold tracking-tight">
          APP<span className="grad-text">VERSE</span>
        </span>
      )}
    </span>
  );
}
