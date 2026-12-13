/**
 * Single source of truth for currency, number, and date formatting across Zytuna Knowledge Club.
 * Uses Indian numbering system (en-IN) and Asia/Kolkata timezone everywhere.
 */

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const INR_EXACT_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const INT_FORMATTER = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function toSafeNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Formats an amount in Indian Rupees with Indian grouping (e.g. ₹1,48,250 or ₹1,48,250.00).
 * Pass `{ decimals: true }` when paise/fractional digits are needed.
 */
export function formatINR(value: unknown, options?: { decimals?: boolean; signed?: boolean }): string {
  const num = toSafeNumber(value);
  const abs = Math.abs(num);
  const hasDecimals = options?.decimals || (Math.round(abs * 100) % 100 !== 0);
  const formatted = hasDecimals ? INR_EXACT_FORMATTER.format(abs) : INR_FORMATTER.format(abs);
  if (num < 0) return `−${formatted}`;
  if (options?.signed && num > 0) return `+${formatted}`;
  return formatted;
}

/**
 * Abbreviates large INR figures using Indian units (K, L, Cr) for KPI cards & chart axes.
 * Always pair with `title={formatINR(value)}` so the exact value is accessible on hover.
 */
export function formatINRCompact(value: unknown): string {
  const num = toSafeNumber(value);
  const sign = num < 0 ? '−' : '';
  const abs = Math.abs(num);

  if (abs >= 1_00_00_000) {
    const cr = abs / 1_00_00_000;
    return `${sign}₹${cr >= 10 ? cr.toFixed(1) : cr.toFixed(2)}Cr`;
  }
  if (abs >= 1_00_000) {
    const l = abs / 1_00_000;
    return `${sign}₹${l >= 10 ? l.toFixed(1) : l.toFixed(2)}L`;
  }
  if (abs >= 1_000) {
    const k = abs / 1_000;
    return `${sign}₹${k >= 100 ? Math.round(k) : k.toFixed(1)}K`;
  }
  return `${sign}₹${INT_FORMATTER.format(Math.round(abs))}`;
}

export function formatCount(value: unknown): string {
  return INT_FORMATTER.format(Math.round(toSafeNumber(value)));
}

export function formatDateIN(value: string | number | Date | null | undefined): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTimeIN(value: string | number | Date | null | undefined): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatRelativeAge(value: string | number | Date | null | undefined): {
  label: string;
  isOver24h: boolean;
} {
  if (!value) return { label: 'Recently', isOver24h: false };
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return { label: 'Recently', isOver24h: false };
  const diffMs = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diffMs / 60_000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (mins < 1) return { label: 'Just now', isOver24h: false };
  if (mins < 60) return { label: `${mins} m ago`, isOver24h: false };
  if (hours < 24) return { label: `${hours} h ago`, isOver24h: false };
  return { label: `${days} d ago`, isOver24h: true };
}
