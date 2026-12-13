import { useState } from 'react';
import { formatINR, formatINRCompact } from '../../lib/format';

export interface DonutSlice {
  id: string;
  label: string;
  amount: number;
  color: string;
}

interface FundDonutChartProps {
  title: string;
  centerCaption?: string;
  slices: DonutSlice[];
}

export function FundDonutChart({
  title,
  centerCaption = 'Total funds',
  slices,
}: FundDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const total = slices.reduce((sum, s) => sum + Math.max(0, s.amount), 0);
  const nonZero = slices.filter((s) => s.amount > 0);
  const size = 188;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = nonZero.length > 1 ? 8 : 0;
  const totalGap = gapPx * nonZero.length;
  const usableCircumference = Math.max(1, circumference - totalGap);

  let runningOffset = 0;
  const segments = nonZero.map((slice) => {
    const fraction = total > 0 ? slice.amount / total : 0;
    const len = Math.max(4, fraction * usableCircumference);
    const dashOffset = -runningOffset;
    runningOffset += len + gapPx;
    return {
      ...slice,
      fraction,
      percent: total > 0 ? (slice.amount / total) * 100 : 0,
      dashArray: `${len} ${circumference}`,
      dashOffset,
    };
  });

  return (
    <section className="zk-card flex flex-col justify-between" aria-label={title}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="m-0 font-semibold" style={{ fontSize: 17, lineHeight: '24px', color: 'var(--ink-900)' }}>
          {title}
        </h3>
        <span className="text-[12px] font-medium" style={{ color: 'var(--ink-500)' }}>
          {slices.length} streams
        </span>
      </div>

      {/* Donut SVG */}
      <div className="relative flex items-center justify-center my-2">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--divider)"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) => {
            const isHovered = hoveredId === seg.id;
            const dimmed = hoveredId !== null && !isHovered;
            return (
              <circle
                key={seg.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="round"
                style={{
                  opacity: dimmed ? 0.4 : 1,
                  transition: 'opacity 160ms ease, stroke-width 160ms ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
          <span
            className="text-[22px] font-bold tabular-nums leading-tight"
            style={{ color: 'var(--ink-900)' }}
            title={formatINR(total)}
          >
            {formatINRCompact(total)}
          </span>
          <span className="text-[11.5px] font-medium mt-0.5" style={{ color: 'var(--ink-500)' }}>
            {centerCaption}
          </span>
        </div>
      </div>

      {/* Legend Rows */}
      <div className="mt-3 space-y-2">
        {slices.map((slice) => {
          const pct = total > 0 ? ((Math.max(0, slice.amount) / total) * 100).toFixed(1) : '0.0';
          const isHovered = hoveredId === slice.id;
          return (
            <div
              key={slice.id}
              onMouseEnter={() => setHoveredId(slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-[8px] transition-colors cursor-default"
              style={{
                background: isHovered ? 'var(--surface-muted)' : 'transparent',
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: slice.color }}
                />
                <span className="text-[13px] font-medium truncate" style={{ color: 'var(--ink-700)' }}>
                  {slice.label}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 tabular-nums text-[12.5px]">
                <span className="font-semibold" style={{ color: 'var(--ink-900)' }}>
                  {formatINR(slice.amount)}
                </span>
                <span className="w-11 text-right text-[11.5px]" style={{ color: 'var(--ink-500)' }}>
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
