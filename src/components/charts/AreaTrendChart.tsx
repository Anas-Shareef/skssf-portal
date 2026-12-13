import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatINR, formatINRCompact } from '../../lib/format';
import { CHART_THEME } from './chartTheme';

export interface TrendPoint {
  label: string;
  primary: number;
  secondary: number;
}

export interface SummarySegment {
  label: string;
  value: string;
  sublabel?: string;
  accentColor: string;
}

interface AreaTrendChartProps {
  title: string;
  headlineValue: string;
  headlineTooltip?: string;
  delta?: { value: string; direction: 'up' | 'down' } | null;
  comparisonLabel?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  points: TrendPoint[];
  periods?: { key: string; label: string }[];
  activePeriod?: string;
  onPeriodChange?: (period: string) => void;
  segments?: SummarySegment[];
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function AreaTrendChart({
  title,
  headlineValue,
  headlineTooltip,
  delta,
  comparisonLabel = 'vs previous period',
  primaryLabel = 'Collections',
  secondaryLabel = 'Disbursals',
  points,
  periods,
  activePeriod,
  onPeriodChange,
  segments,
}: AreaTrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 560;
  const height = 210;
  const padL = 52;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const { maxVal, yTicks, primaryCoords, secondaryCoords, areaPath, linePath, dashPath } =
    useMemo(() => {
      const safePoints =
        points.length >= 2
          ? points
          : [
              { label: 'Start', primary: 0, secondary: 0 },
              { label: 'Current', primary: 0, secondary: 0 },
            ];
      const rawMax = Math.max(
        1000,
        ...safePoints.map((p) => Math.max(p.primary, p.secondary)),
      );
      const niceMax = Math.ceil(rawMax * 1.15);
      const ticks = [0, 0.33, 0.66, 1].map((r) => Math.round(niceMax * r));

      const toX = (i: number) =>
        padL + (i / Math.max(1, safePoints.length - 1)) * plotW;
      const toY = (v: number) =>
        padT + plotH - (Math.max(0, v) / niceMax) * plotH;

      const pCoords = safePoints.map((p, i) => ({ x: toX(i), y: toY(p.primary) }));
      const sCoords = safePoints.map((p, i) => ({ x: toX(i), y: toY(p.secondary) }));

      const pLine = buildSmoothPath(pCoords);
      const sLine = buildSmoothPath(sCoords);
      const last = pCoords[pCoords.length - 1];
      const first = pCoords[0];
      const area = `${pLine} L ${last.x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${first.x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

      return {
        maxVal: niceMax,
        yTicks: ticks,
        primaryCoords: pCoords,
        secondaryCoords: sCoords,
        areaPath: area,
        linePath: pLine,
        dashPath: sLine,
      };
    }, [points, plotH, plotW]);

  const safePoints =
    points.length >= 2
      ? points
      : [
          { label: 'Start', primary: 0, secondary: 0 },
          { label: 'Current', primary: 0, secondary: 0 },
        ];
  const activePoint = hoverIdx !== null ? safePoints[hoverIdx] : null;
  const activeCoord = hoverIdx !== null ? primaryCoords[hoverIdx] : null;

  return (
    <section
      className="zk-card flex flex-col justify-between"
      aria-label={`${title} trend chart`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-4 flex-wrap">
          <h3 className="m-0 font-semibold" style={{ fontSize: 17, lineHeight: '24px', color: 'var(--ink-900)' }}>
            {title}
          </h3>
          <div className="flex items-center gap-3 text-[12px]" style={{ color: 'var(--ink-500)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: CHART_THEME.primaryStroke }} />
              {primaryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 inline-block"
                style={{ borderTop: `2px dashed ${CHART_THEME.comparisonStroke}` }}
              />
              {secondaryLabel}
            </span>
          </div>
        </div>

        {periods && periods.length > 0 && onPeriodChange && (
          <div
            className="inline-flex p-0.5 rounded-[10px]"
            style={{ background: 'var(--app-bg)', border: '1px solid var(--border)' }}
            role="tablist"
            aria-label="Chart period"
          >
            {periods.map((p) => {
              const active = p.key === activePeriod;
              return (
                <button
                  key={p.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onPeriodChange(p.key)}
                  className="px-2.5 py-1 text-[12px] font-semibold rounded-[8px] border-0 cursor-pointer transition-colors"
                  style={{
                    background: active ? 'var(--surface)' : 'transparent',
                    color: active ? 'var(--ink-900)' : 'var(--ink-500)',
                    boxShadow: active ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Split: Left Headline + Right Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 flex flex-col justify-center">
          <div className="text-[12px] font-medium mb-1" style={{ color: 'var(--ink-500)' }}>
            Net Period Volume
          </div>
          <div
            title={headlineTooltip}
            className="tabular-nums font-bold tracking-tight"
            style={{ fontSize: 32, lineHeight: '38px', color: 'var(--ink-900)', letterSpacing: '-0.02em' }}
          >
            {headlineValue}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {delta ? (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums"
                style={{
                  background: delta.direction === 'up' ? 'var(--success-bg)' : 'var(--danger-bg)',
                  color: delta.direction === 'up' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {delta.direction === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {delta.value}
              </span>
            ) : null}
            <span className="text-[12px]" style={{ color: 'var(--ink-500)' }}>
              {comparisonLabel}
            </span>
          </div>
        </div>

        <div className="lg:col-span-8 relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="zkAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-500)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines + Indian abbreviated Y-axis */}
            {yTicks.map((tick, idx) => {
              const y = padT + plotH - (tick / maxVal) * plotH;
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    x2={width - padR}
                    y1={y}
                    y2={y}
                    stroke="var(--divider)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="var(--ink-400)"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {formatINRCompact(tick)}
                  </text>
                </g>
              );
            })}

            {/* Area fill & curves */}
            <path d={areaPath} fill="url(#zkAreaGrad)" />
            <path
              d={dashPath}
              fill="none"
              stroke="var(--ink-400)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d={linePath}
              fill="none"
              stroke="var(--brand-700)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* X-axis labels */}
            {safePoints.map((pt, i) => {
              const step = safePoints.length > 8 ? Math.ceil(safePoints.length / 6) : 1;
              if (i % step !== 0 && i !== safePoints.length - 1) return null;
              return (
                <text
                  key={pt.label + i}
                  x={primaryCoords[i].x}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--ink-400)"
                >
                  {pt.label}
                </text>
              );
            })}

            {/* Crosshair + hover capture columns */}
            {activeCoord && (
              <>
                <line
                  x1={activeCoord.x}
                  x2={activeCoord.x}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="var(--brand-500)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r="4.5"
                  fill="var(--surface)"
                  stroke="var(--brand-700)"
                  strokeWidth="2.5"
                />
                {hoverIdx !== null && secondaryCoords[hoverIdx] && (
                  <circle
                    cx={secondaryCoords[hoverIdx].x}
                    cy={secondaryCoords[hoverIdx].y}
                    r="3.5"
                    fill="var(--surface)"
                    stroke="var(--ink-400)"
                    strokeWidth="2"
                  />
                )}
              </>
            )}

            {primaryCoords.map((c, i) => {
              const colW = plotW / Math.max(1, primaryCoords.length - 1);
              return (
                <rect
                  key={i}
                  x={Math.max(padL, c.x - colW / 2)}
                  y={padT}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                  onFocus={() => setHoverIdx(i)}
                  tabIndex={0}
                  aria-label={`${safePoints[i].label}: ${primaryLabel} ${formatINR(safePoints[i].primary)}, ${secondaryLabel} ${formatINR(safePoints[i].secondary)}`}
                />
              );
            })}
          </svg>

          {activePoint && activeCoord && (
            <div
              className="pointer-events-none absolute z-10 rounded-[12px] px-3 py-2 text-[12px] shadow-lg"
              style={{
                top: 8,
                left: activeCoord.x > width * 0.6 ? 'auto' : `${(activeCoord.x / width) * 100}%`,
                right: activeCoord.x > width * 0.6 ? `${((width - activeCoord.x) / width) * 100}%` : 'auto',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-lift)',
                minWidth: 168,
              }}
            >
              <div className="font-semibold mb-1" style={{ color: 'var(--ink-900)' }}>
                {activePoint.label}
              </div>
              <div className="flex items-center justify-between gap-4 tabular-nums">
                <span style={{ color: 'var(--ink-500)' }}>{primaryLabel}</span>
                <span className="font-semibold" style={{ color: 'var(--brand-700)' }}>
                  {formatINR(activePoint.primary)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 tabular-nums mt-0.5">
                <span style={{ color: 'var(--ink-500)' }}>{secondaryLabel}</span>
                <span className="font-semibold" style={{ color: 'var(--ink-700)' }}>
                  {formatINR(activePoint.secondary)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Segmented Summary Strip */}
      {segments && segments.length > 0 && (
        <div
          className="mt-5 grid grid-cols-1 sm:grid-cols-3 rounded-[14px] overflow-hidden"
          style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
        >
          {segments.map((seg, idx) => (
            <div
              key={seg.label}
              className="p-3.5 relative flex flex-col justify-between"
              style={{
                borderRight: idx < segments.length - 1 ? '1px solid var(--divider)' : 'none',
              }}
            >
              <div>
                <div className="text-[12px] font-medium" style={{ color: 'var(--ink-500)' }}>
                  {seg.label}
                </div>
                <div
                  className="mt-1 text-[18px] font-bold tabular-nums"
                  style={{ color: 'var(--ink-900)' }}
                >
                  {seg.value}
                </div>
                {seg.sublabel && (
                  <div className="mt-0.5 text-[11.5px]" style={{ color: 'var(--ink-500)' }}>
                    {seg.sublabel}
                  </div>
                )}
              </div>
              <div
                className="mt-2.5 h-[3px] w-full rounded-full"
                style={{ background: seg.accentColor }}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
