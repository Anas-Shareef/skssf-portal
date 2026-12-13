interface BrandLogoProps {
  /** Display size of the mark in pixels (minimum enforced: 28px). */
  size?: number;
  /** Show the live-text "Zytuna / KNOWLEDGE CLUB" wordmark beside the mark. */
  showWordmark?: boolean;
  /** Use mono-white mark and light text for dark hero surfaces. */
  onDark?: boolean;
  /** Optional compact mode for collapsed icon rail. */
  collapsed?: boolean;
  className?: string;
}

/**
 * Official Zytuna Knowledge Club brand lockup.
 * Uses the cleaned transparent logo-mark.png (or logo-mark-white.png on dark surfaces)
 * with proportional spacing and live Plus Jakarta Sans typography.
 */
export function BrandLogo({
  size = 36,
  showWordmark = true,
  onDark = false,
  collapsed = false,
  className = '',
}: BrandLogoProps) {
  const markSize = Math.max(28, size);
  const src = onDark ? '/logo-mark-white.png' : '/logo-mark.png';

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${className}`}
      style={{ padding: `${Math.round(markSize * 0.08)}px 0` }}
    >
      <img
        src={src}
        alt="Zytuna Knowledge Club"
        width={markSize}
        height={markSize}
        style={{
          width: markSize,
          height: markSize,
          objectFit: 'contain',
          flexShrink: 0,
        }}
      />
      {showWordmark && !collapsed && (
        <div className="flex flex-col leading-none min-w-0">
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 18,
              lineHeight: '20px',
              letterSpacing: '-0.02em',
              color: onDark ? '#FFFFFF' : 'var(--ink-900)',
            }}
          >
            Zytuna
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: 10.5,
              lineHeight: '14px',
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: onDark ? 'rgba(255,255,255,0.78)' : 'var(--brand-600)',
              marginTop: 2,
            }}
          >
            Knowledge Club
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Faint crescent watermark extracted from the brand identity for the sidebar gradient help card.
 */
export function BrandCrescentWatermark({ className = '' }: { className?: string }) {
  return (
    <img
      src="/logo-mark-white.png"
      alt=""
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        right: -18,
        bottom: -22,
        width: 118,
        height: 118,
        objectFit: 'contain',
        opacity: 0.14,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    />
  );
}
