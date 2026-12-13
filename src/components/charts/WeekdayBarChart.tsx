
import { formatINRCompact } from '../../lib/format';

export interface WeekdayPoint {
  day: string;
  amount: number;
  count: number;
}

interface WeekdayBarChartProps {
  title: string;
  subtitle?: string;
  data: WeekdayPoint[];
}

export function WeekdayBarChart({ title, subtitle, data }: WeekdayBarChartProps) {
  const maxAmount = Math.max(1, ...data.map((d) => d.amount));
  const peakDay = data.reduce(
    (best, cur) => (cur.amount > best.amount ? cur : best),
    data[0] || { day: '—', amount: 0, count: 0 },
  );

  return (
    <section className="zk-card flex flex-col justify-between" aria-label={title}>
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="m-0 font-semibold" style={{ fontSize: 16, lineHeight: '22px', color: 'var(--ink-900)' }}>
            {title}
          </h3>
          {subtitle && (
            <div className="text-[12px] mt-0.5" style={{ color: 'var(--ink-500)' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-[132px] pt-6">
        {data.map((item) => {
          const isPeak = item.day === peakDay.day && item.amount > 0;
          const pct = Math.max(16, Math.round((item.amount / maxAmount) * 100));
          return (
            <div key={item.day} className="flex flex-col items-center h-full justify-end gap-2">
              <div className="relative w-full flex flex-col items-center justify-end flex-1">
                {isPeak && (
                  <span
                    className="mb-1 text-[11px] font-bold tabular-nums whitespace-nowrap"
                    style={{ color: 'var(--ink-900)' }}
                  >
                    {formatINRCompact(item.amount)}
                  </span>
                )}
                <div
                  title={`${item.day}: ${formatINRCompact(item.amount)} (${item.count} entries)`}
                  className="w-full max-w-[26px] rounded-[8px] transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    background: isPeak
                      ? 'linear-gradient(180deg, var(--brand-600) 0%, var(--brand-700) 100%)'
                      : 'var(--brand-100)',
                  }}
                />
              </div>
              <span
                className="text-[11px] font-medium"
                style={{
                  color: isPeak ? 'var(--brand-700)' : 'var(--ink-500)',
                  fontWeight: isPeak ? 700 : 500,
                }}
              >
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
