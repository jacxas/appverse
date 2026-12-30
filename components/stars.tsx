export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value * 2) / 2; // medias estrellas
  const stars = [1, 2, 3, 4, 5];
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} de 5`} role="img">
      {stars.map((i) => {
        const fill = full >= i ? 1 : full >= i - 0.5 ? 0.5 : 0;
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
            <defs>
              <linearGradient id={`half-${i}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="50%" stopColor="#3a3a55" />
              </linearGradient>
            </defs>
            <path
              d="M12 2.5l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.56l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96L12 2.5z"
              fill={fill === 1 ? "#fbbf24" : fill === 0.5 ? `url(#half-${i})` : "#3a3a55"}
            />
          </svg>
        );
      })}
    </span>
  );
}
