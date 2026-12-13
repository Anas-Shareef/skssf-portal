
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';

export type PillStatus =
  | 'completed'
  | 'approved'
  | 'paid'
  | 'pending'
  | 'rejected'
  | 'failed'
  | 'reversed'
  | 'locked'
  | 'info'
  | 'neutral';

interface StatusPillProps {
  status: string;
  label?: string;
}

export function StatusPill({ status, label }: StatusPillProps) {
  const s = (status || '').toLowerCase();

  let cls = 'zk-pill-neutral';
  let Icon = Clock;
  let text = label || status || 'Unknown';

  if (['completed', 'approved', 'paid', 'active', 'verified', 'settled'].includes(s)) {
    cls = 'zk-pill-success';
    Icon = CheckCircle2;
    if (!label) text = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (['pending', 'review', 'in_review', 'under_review', 'due', 'submitted'].includes(s)) {
    cls = 'zk-pill-warning';
    Icon = Clock;
    if (!label) text = s === 'in_review' || s === 'under_review' ? 'Pending Review' : s.charAt(0).toUpperCase() + s.slice(1);
  } else if (['rejected', 'failed', 'overdue', 'late', 'cancelled', 'declined'].includes(s)) {
    cls = 'zk-pill-danger';
    Icon = XCircle;
    if (!label) text = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (['reversed', 'refunded', 'withdrawn'].includes(s)) {
    cls = 'zk-pill-neutral';
    Icon = RotateCcw;
    if (!label) text = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (['locked', 'frozen', 'closed'].includes(s)) {
    cls = 'zk-pill-neutral';
    Icon = Lock;
    if (!label) text = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (['info', 'disbursed', 'checked-out', 'panel'].includes(s)) {
    cls = 'zk-pill-info';
    Icon = Info;
    if (!label) text = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (!label && s) {
    text = s.charAt(0).toUpperCase() + s.slice(1);
  } else {
    Icon = AlertCircle;
  }

  return (
    <span className={`zk-pill ${cls}`}>
      <Icon size={12} strokeWidth={2.2} />
      <span>{text}</span>
    </span>
  );
}

export function RoleChip({ role }: { role: string }) {
  const r = (role || 'member').toLowerCase();
  if (r === 'super') {
    return (
      <span
        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider"
        style={{ background: 'var(--brand-100)', color: 'var(--brand-900)' }}
      >
        Super Admin
      </span>
    );
  }
  if (r === 'admin') {
    return (
      <span
        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider"
        style={{ background: 'var(--brand-50)', color: 'var(--brand-700)', border: '1px solid var(--brand-100)' }}
      >
        Admin
      </span>
    );
  }
  if (r === 'coordinator') {
    return (
      <span
        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider"
        style={{ background: 'var(--info-bg)', color: 'var(--info)' }}
      >
        Coordinator
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider"
      style={{ background: 'var(--surface-muted)', color: 'var(--ink-500)', border: '1px solid var(--border)' }}
    >
      Member
    </span>
  );
}
