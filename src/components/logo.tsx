/**
 * Placeholder logo: a gold beamed-note mark on an indigo tile, plus the wordmark.
 * Swap for the academy's real logo once it exists.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="clma-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-brand-600)" }} />
          <stop offset="1" style={{ stopColor: "var(--color-brand-950)" }} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#clma-tile)" />
      {/* Beamed eighth notes */}
      <path d="M15 12.5 L29 9.5 V13 L15 16 Z" fill="var(--color-accent-300)" />
      <rect x="15" y="12.5" width="2.4" height="15" rx="1.2" fill="var(--color-accent-300)" />
      <rect x="26.6" y="9.5" width="2.4" height="14.5" rx="1.2" fill="var(--color-accent-300)" />
      <ellipse cx="13.2" cy="28" rx="4.2" ry="3.2" transform="rotate(-20 13.2 28)" fill="var(--color-accent-300)" />
      <ellipse cx="24.8" cy="24.5" rx="4.2" ry="3.2" transform="rotate(-20 24.8 24.5)" fill="var(--color-accent-300)" />
    </svg>
  );
}

const TONES = {
  dark: { main: "text-ink-900 dark:text-white", sub: "text-brand-700 dark:text-brand-300" },
  light: { main: "text-white", sub: "text-accent-200" },
  // Light over the hero, dark once the scroll header turns cream.
  auto: {
    main: "text-white transition-colors duration-500 group-data-[scrolled=true]/hdr:text-ink-900",
    sub: "text-accent-200 transition-colors duration-500 group-data-[scrolled=true]/hdr:text-brand-700",
  },
} as const;

export function Logo({ tone = "dark", compact = false }: { tone?: keyof typeof TONES; compact?: boolean }) {
  const { main, sub } = TONES[tone];
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-lg font-semibold tracking-tight ${main}`}>City Levite</span>
          <span className={`text-[0.65rem] font-semibold uppercase tracking-[0.18em] ${sub}`}>Music Academy</span>
        </span>
      )}
    </span>
  );
}
