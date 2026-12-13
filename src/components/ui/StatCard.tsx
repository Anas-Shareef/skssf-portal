import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  numericValue?: number;
  formatAnimated?: (n: number) => string;
  tooltipValue?: string;
  icon: LucideIcon;
  delta?: {
    value: string;
    direction: 'up' | 'down' | 'neutral';
  } | null;
  comparisonText?: string;
  sparkline?: number[];
  footer?: React.ReactNode;
  onClick?: () => void;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}

export function StatCard({
  label,
  value,
  numericValue,
  formatAnimated,
  tooltipValue,
  icon: Icon,
  delta,
  comparisonText,
  sparkline,
  footer,
  onClick,
}: StatCardProps) {
  const reducedMotion = useReducedMotion();
  const hasAnimatedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (
      reducedMotion ||
      hasAnimatedRef.current ||
      numericValue === undefined ||
      !formatAnimated ||
      !Number.isFinite(numericValue)
    ) {
      setDisplayValue(value);
      return;
    }

    hasAnimatedRef.current = true;
    const duration = 520;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(formatAnimated(numericValue * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, numericValue, formatAnimated, reducedMotion]);

  const renderSparkline = () => {
    if (!sparkline || sparkline.length < 2) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    const pts = sparkline
      .map((v, idx) => {
        const x = (idx / (sparkline.length - 1)) * 64;
        const y = 21 - ((v - min) / span) * 18;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg width="64" height="24" viewBox="0 0 64 24" className="shrink-0" aria-hidden="true">
        <polyline
          fill="none"
          stroke="var(--brand-500)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={pts}
        />
      </svg>
    );
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
      className={`zk-card zk-card-lift flex flex-col justify-between ${onClick ? 'cursor-pointer' : ''}`}
      style={{ minHeight: 132 }}
    >
      <div className="flex items-center justify-between gap-2">
        <span style={{ fontSize: 13, lineHeight: '18px', fontWeight: 500, color: 'var(--ink-500)' }}>
          {label}
        </span>
        <span
          className="flex items-center justify-center shrink-0"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: 'var(--brand-100)',
            color: 'var(--brand-700)',
          }}
        >
          <Icon size={16} strokeWidth={1.9} />
        </span>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              title={tooltipValue}
              className="tabular-nums font-bold tracking-tight"
              style={{
                fontSize: 30,
                lineHeight: '36px',
                color: 'var(--ink-900)',
                letterSpacing: '-0.02em',
              }}
            >
              {displayValue}
            </span>

            {delta && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                style={{
                  background:
                    delta.direction === 'up'
                      ? 'var(--success-bg)'
                      : delta.direction === 'down'
                      ? 'var(--danger-bg)'
                      : 'var(--surface-muted)',
                  color:
                    delta.direction === 'up'
                      ? 'var(--success)'
                      : delta.direction === 'down'
                      ? 'var(--danger)'
                      : 'var(--ink-500)',
                }}
              >
                {delta.direction === 'up' ? (
                  <ArrowUpRight size={12} />
                ) : delta.direction === 'down' ? (
                  <ArrowDownRight size={12} />
                ) : (
                  <Minus size={12} />
                )}
                {delta.value}
              </span>
            )}
          </div>

          <div className="mt-1" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--ink-500)' }}>
            {comparisonText || (delta ? '' : 'No previous period')}
          </div>
        </div>

        {renderSparkline()}
      </div>

      {footer && (
        <div
          className="mt-3 pt-2.5 text-[11.5px] flex flex-wrap items-center gap-2"
          style={{ borderTop: '1px solid var(--divider)', color: 'var(--ink-500)' }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
