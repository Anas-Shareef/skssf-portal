

interface EfficiencyGaugeProps {
  title: string;
  percentage: number;
  targetLabel: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EfficiencyGauge({
  title,
  percentage,
  targetLabel,
  actionLabel = 'View details',
  onAction,
}: EfficiencyGaugeProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const totalTicks = 28;
  const activeTicks = Math.round((clamped / 100) * totalTicks);
  const cx = 120;
  const cy = 112;
  const rInner = 74;
  const rOuter = 94;

  return (
    <section className="zk-card flex flex-col justify-between" aria-label={title}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 font-semibold" style={{ fontSize: 16, lineHeight: '22px', color: 'var(--ink-900)' }}>
          {title}
        </h3>
      </div>

      <div className="relative flex flex-col items-center justify-center mt-2">
        <svg viewBox="0 0 240 132" className="w-full max-w-[240px] h-auto">
          {Array.from({ length: totalTicks }).map((_, idx) => {
            const angle = Math.PI + (idx / (totalTicks - 1)) * Math.PI;
            const x1 = cx + Math.cos(angle) * rInner;
            const y1 = cy + Math.sin(angle) * rInner;
            const x2 = cx + Math.cos(angle) * rOuter;
            const y2 = cy + Math.sin(angle) * rOuter;
            const filled = idx < activeTicks;
            return (
              <line
                key={idx}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke={filled ? 'var(--success)' : 'var(--divider)'}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        <div className="text-center -mt-12">
          <div
            className="text-[28px] font-bold tabular-nums leading-none"
            style={{ color: 'var(--ink-900)' }}
          >
            {clamped.toFixed(0)}%
          </div>
          <div className="mt-1.5 text-[12px]" style={{ color: 'var(--ink-500)' }}>
            {targetLabel}
          </div>
          {onAction && (
            <button
              type="button"
              onClick={onAction}
              className="zk-btn zk-btn-secondary zk-btn-sm mt-3"
              style={{ height: 32, fontSize: 12 }}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
