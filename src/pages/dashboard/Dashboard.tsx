import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Boxes,
  Check,
  CircleDollarSign,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  HandHeart,
  Inbox,
  Landmark,
  PackageCheck,
  Plus,
  Share2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { DateRangeKey, ShellOutletContext } from '../../layouts/DashboardLayout';
import { localDb, syncFromBackend } from '../../lib/localDb';
import {
  formatCount,
  formatDateIN,
  formatINR,
  formatINRCompact,
  formatRelativeAge,
} from '../../lib/format';
import { supabase } from '../../lib/supabaseClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { StatusPill } from '../../components/ui/StatusPill';
import { DashboardSkeleton, EmptyState } from '../../components/ui/EmptyState';
import { AreaTrendChart, type TrendPoint } from '../../components/charts/AreaTrendChart';
import { FundDonutChart } from '../../components/charts/FundDonutChart';
import { EfficiencyGauge } from '../../components/charts/EfficiencyGauge';
import { WeekdayBarChart, type WeekdayPoint } from '../../components/charts/WeekdayBarChart';

const PERIOD_OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '12m', label: '12M' },
];

const PERIOD_DAYS: Record<DateRangeKey, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '12m': 365,
};

function parseDateSafe(raw: unknown): Date | null {
  if (!raw) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildTrendSeries(
  loans: any[],
  donations: any[],
  rangeKey: DateRangeKey,
): {
  points: TrendPoint[];
  periodCollections: number;
  periodDisbursals: number;
  prevCollections: number;
  hasPrevComparison: boolean;
} {
  const days = PERIOD_DAYS[rangeKey];
  const now = new Date();
  const bucketCount = rangeKey === '7d' ? 7 : rangeKey === '30d' ? 6 : rangeKey === '90d' ? 6 : 6;
  const stepMs = (days * 86_400_000) / bucketCount;
  const startMs = now.getTime() - days * 86_400_000;
  const prevStartMs = startMs - days * 86_400_000;

  const buckets = Array.from({ length: bucketCount }).map((_, idx) => {
    const bEnd = new Date(startMs + (idx + 1) * stepMs);
    const label =
      rangeKey === '12m'
        ? bEnd.toLocaleDateString('en-IN', { month: 'short' })
        : bEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return { label, primary: 0, secondary: 0 };
  });

  let periodCollections = 0;
  let periodDisbursals = 0;
  let prevCollections = 0;

  // Collect paid installments & donations as Collections; approved/completed loan amounts as Disbursals
  loans.forEach((loan) => {
    const isDisbursed = ['approved', 'completed'].includes(String(loan.status || '').toLowerCase());
    const loanDate = parseDateSafe(loan.approvedDate || loan.submittedDate || loan.created_at);
    if (isDisbursed && loanDate) {
      const t = loanDate.getTime();
      if (t >= startMs && t <= now.getTime()) {
        const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - startMs) / stepMs)));
        buckets[idx].secondary += Number(loan.amt || 0);
        periodDisbursals += Number(loan.amt || 0);
      }
    }

    const schedule = Array.isArray(loan.schedule) ? loan.schedule : [];
    if (schedule.length > 0) {
      schedule.forEach((inst: any) => {
        if (inst.paid || inst.status === 'PAID' || inst.status === 'approved') {
          const payDate = parseDateSafe(inst.paidDate || inst.paid_at || inst.dueDate || loan.submittedDate);
          const amt = Number(inst.paidAmount || inst.amt || 0);
          if (payDate && amt > 0) {
            const t = payDate.getTime();
            if (t >= startMs && t <= now.getTime()) {
              const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - startMs) / stepMs)));
              buckets[idx].primary += amt;
              periodCollections += amt;
            } else if (t >= prevStartMs && t < startMs) {
              prevCollections += amt;
            }
          }
        }
      });
    } else if (Number(loan.total_paid || 0) > 0 && loanDate) {
      const t = loanDate.getTime();
      const paid = Number(loan.total_paid || 0);
      if (t >= startMs && t <= now.getTime()) {
        const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - startMs) / stepMs)));
        buckets[idx].primary += paid;
        periodCollections += paid;
      } else if (t >= prevStartMs && t < startMs) {
        prevCollections += paid;
      }
    }
  });

  donations.forEach((don) => {
    const donDate = parseDateSafe(don.date || don.created_at);
    const amt = Number(don.amount || don.amt || 0);
    if (donDate && amt > 0) {
      const t = donDate.getTime();
      if (t >= startMs && t <= now.getTime()) {
        const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - startMs) / stepMs)));
        buckets[idx].primary += amt;
        periodCollections += amt;
      } else if (t >= prevStartMs && t < startMs) {
        prevCollections += amt;
      }
    }
  });

  return {
    points: buckets,
    periodCollections,
    periodDisbursals,
    prevCollections,
    hasPrevComparison: prevCollections > 0,
  };
}

function buildWeekdayActivity(loans: any[], donations: any[]): WeekdayPoint[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const totals = days.map((day) => ({ day, amount: 0, count: 0 }));

  loans.forEach((l) => {
    const d = parseDateSafe(l.submittedDate || l.created_at);
    if (d) {
      const w = d.getDay();
      totals[w].amount += Number(l.amt || 0);
      totals[w].count += 1;
    }
  });

  donations.forEach((don) => {
    const d = parseDateSafe(don.date || don.created_at);
    if (d) {
      const w = d.getDay();
      totals[w].amount += Number(don.amount || don.amt || 0);
      totals[w].count += 1;
    }
  });

  return totals;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const outlet = useOutletContext<ShellOutletContext | undefined>();
  const [localRange, setLocalRange] = useState<DateRangeKey>('30d');
  const dateRange = outlet?.dateRange ?? localRange;
  const setDateRange = outlet?.setDateRange ?? setLocalRange;

  const role = profile?.role || 'member';
  const prefix =
    role === 'super'
      ? '/super-admin/dashboard'
      : role === 'admin'
      ? '/admin/dashboard'
      : '/member/dashboard';

  const [allLoans, setAllLoans] = useState<any[]>(() => localDb.getLoans());
  const [allUsers, setAllUsers] = useState<any[]>(() => localDb.getUsers());
  const [products, setProducts] = useState<any[]>(() => localDb.getProducts());
  const [units, setUnits] = useState<any[]>(() => localDb.getUnits());
  const [kits, setKits] = useState<any[]>(() => localDb.getKits());
  const [missions, setMissions] = useState<any[]>(() => localDb.getCampaigns());
  const [donations, setDonations] = useState<any[]>(() => localDb.getDonations());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setSyncing(true);
    Promise.resolve(syncFromBackend()).finally(() => setSyncing(false));

    const handleUpdate = () => {
      setAllLoans(localDb.getLoans());
      setAllUsers(localDb.getUsers());
      setProducts(localDb.getProducts());
      setUnits(localDb.getUnits());
      setKits(localDb.getKits());
      setMissions(localDb.getCampaigns());
      setDonations(localDb.getDonations());
    };
    window.addEventListener('appDataUpdated', handleUpdate);
    return () => window.removeEventListener('appDataUpdated', handleUpdate);
  }, []);

  if (role === 'member') {
    return <MemberDashboard profile={profile} navigate={navigate} />;
  }

  const isAdmin = role === 'admin';
  const branch = profile?.branch || '';

  const scopedLoans = useMemo(() => {
    if (!isAdmin || !branch) return allLoans;
    return allLoans.filter((l: any) => l.branch === branch || !l.branch);
  }, [allLoans, isAdmin, branch]);

  const scopedMembers = useMemo(() => {
    const membersOnly = allUsers.filter((u: any) => u.role === 'member');
    if (!isAdmin || !branch) return membersOnly;
    return membersOnly.filter((u: any) => u.branch === branch);
  }, [allUsers, isAdmin, branch]);

  const pendingLoansList = useMemo(
    () => scopedLoans.filter((l: any) => l.status === 'pending'),
    [scopedLoans],
  );
  const approvedLoans = scopedLoans.filter((l: any) => l.status === 'approved');
  const completedLoans = scopedLoans.filter((l: any) => l.status === 'completed');

  const totalDisbursed = [...approvedLoans, ...completedLoans].reduce(
    (s, l) => s + Number(l.amt || 0),
    0,
  );
  const totalCollected = scopedLoans.reduce((s, l) => s + Number(l.total_paid || 0), 0);
  const pendingValue = pendingLoansList.reduce((s, l) => s + Number(l.amt || 0), 0);
  const outstandingValue = Math.max(0, totalDisbursed - totalCollected);
  const collectionRate = totalDisbursed > 0 ? (totalCollected / totalDisbursed) * 100 : 0;

  const totalDonations = donations.reduce((s, d) => s + Number(d.amount || d.amt || 0), 0);
  const totalMissionRaised = missions.reduce((s, m) => s + Number(m.received || 0), 0);
  const activeMembersCount = scopedMembers.filter((u: any) => u.active !== false).length;

  const lowStockCount = products.filter((p: any) => Number(p.available_quantity || 0) < 5).length;
  const checkedOutUnits = units.filter((u: any) => u.status === 'Checked-out' || u.status === 'checked_out').length;
  const activeMissionsCount = missions.filter((m: any) => m.stat === 'Active').length;

  const trend = useMemo(
    () => buildTrendSeries(scopedLoans, donations, dateRange),
    [scopedLoans, donations, dateRange],
  );

  const weekdayData = useMemo(
    () => buildWeekdayActivity(scopedLoans, donations),
    [scopedLoans, donations],
  );
  const hasWeekdayData = weekdayData.some((d) => d.count > 0);

  const collectionsDelta = useMemo(() => {
    if (!trend.hasPrevComparison || trend.prevCollections <= 0) return null;
    const pct = ((trend.periodCollections - trend.prevCollections) / trend.prevCollections) * 100;
    return {
      value: `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`,
      direction: (pct >= 0 ? 'up' : 'down') as 'up' | 'down',
    };
  }, [trend]);

  const recentRows = useMemo(() => {
    return [...scopedLoans]
      .sort((a, b) => {
        const da = parseDateSafe(a.submittedDate || a.created_at)?.getTime() || 0;
        const db = parseDateSafe(b.submittedDate || b.created_at)?.getTime() || 0;
        return db - da;
      })
      .slice(0, 6);
  }, [scopedLoans]);

  const handleCopyRef = (id: string) => {
    if (!id) return;
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  if (syncing && allLoans.length === 0 && allUsers.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5">
      {/* Row 1: Page Header */}
      <PageHeader
        title="Dashboard"
        subtitle={
          isAdmin && branch
            ? `Financial and operational overview for ${branch}`
            : 'An overview of financial performance and platform activity'
        }
        badge={
          isAdmin && branch ? (
            <span className="zk-pill zk-pill-brand">Unit: {branch}</span>
          ) : undefined
        }
      />

      {/* Row 2: 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Total Members"
          value={formatCount(scopedMembers.length)}
          numericValue={scopedMembers.length}
          formatAnimated={(n) => formatCount(n)}
          icon={Users}
          delta={null}
          comparisonText={`${formatCount(activeMembersCount)} active accounts`}
          onClick={() => navigate(`${prefix}/members`)}
        />

        <StatCard
          label="Total Disbursed"
          value={formatINRCompact(totalDisbursed)}
          numericValue={totalDisbursed}
          formatAnimated={(n) => formatINRCompact(n)}
          tooltipValue={formatINR(totalDisbursed)}
          icon={Wallet}
          delta={null}
          comparisonText={`${formatCount(approvedLoans.length + completedLoans.length)} approved loans`}
          footer={
            <span>
              Available/Recovered {formatINRCompact(totalCollected)} · Pending {formatINRCompact(pendingValue)} · Outstanding {formatINRCompact(outstandingValue)}
            </span>
          }
          onClick={() => navigate(`${prefix}/loans`)}
        />

        <StatCard
          label="Total Collections"
          value={formatINRCompact(totalCollected)}
          numericValue={totalCollected}
          formatAnimated={(n) => formatINRCompact(n)}
          tooltipValue={formatINR(totalCollected)}
          icon={TrendingUp}
          delta={collectionsDelta}
          comparisonText={
            trend.hasPrevComparison
              ? `vs ${formatINRCompact(trend.prevCollections)} last period`
              : 'No previous period'
          }
          sparkline={trend.points.map((p) => p.primary)}
          onClick={() => navigate(`${prefix}/repayments`)}
        />

        <StatCard
          label="Donations & Missions"
          value={formatINRCompact(totalDonations + totalMissionRaised)}
          numericValue={totalDonations + totalMissionRaised}
          formatAnimated={(n) => formatINRCompact(n)}
          tooltipValue={formatINR(totalDonations + totalMissionRaised)}
          icon={HandHeart}
          delta={null}
          comparisonText={`${formatCount(activeMissionsCount)} active campaigns`}
          onClick={() => navigate(`${prefix}/donations`)}
        />
      </div>

      {/* Row 3: Hero Chart (span 8) + Fund Distribution Donut (span 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <AreaTrendChart
            title="Collections vs Disbursals"
            headlineValue={formatINRCompact(trend.periodCollections)}
            headlineTooltip={formatINR(trend.periodCollections)}
            delta={collectionsDelta}
            comparisonLabel={
              trend.hasPrevComparison ? 'vs previous period' : 'No previous period'
            }
            primaryLabel="Collections"
            secondaryLabel="Disbursals"
            points={trend.points}
            periods={PERIOD_OPTIONS}
            activePeriod={dateRange}
            onPeriodChange={(p) => setDateRange(p as DateRangeKey)}
            segments={[
              {
                label: 'Collections (Period)',
                value: formatINR(trend.periodCollections),
                sublabel: 'Repayments & donations',
                accentColor: 'var(--brand-700)',
              },
              {
                label: 'Disbursals (Period)',
                value: formatINR(trend.periodDisbursals),
                sublabel: 'Approved loan volume',
                accentColor: 'var(--ink-400)',
              },
              {
                label: 'Outstanding Balance',
                value: formatINR(outstandingValue),
                sublabel: 'Active receivable',
                accentColor: 'var(--fund-emergency)',
              },
            ]}
          />
        </div>

        <div className="xl:col-span-4">
          <FundDonutChart
            title="Fund Distribution"
            centerCaption="Total funds"
            slices={[
              {
                id: 'recovered',
                label: 'Repayments Collected',
                amount: totalCollected,
                color: 'var(--fund-wallet)',
              },
              {
                id: 'outstanding',
                label: 'Active Loans Outstanding',
                amount: outstandingValue,
                color: 'var(--fund-chit)',
              },
              {
                id: 'donations',
                label: 'Donations Pool',
                amount: totalDonations,
                color: 'var(--fund-emergency)',
              },
              {
                id: 'missions',
                label: 'Campaign Funds',
                amount: totalMissionRaised,
                color: 'var(--fund-zythuna)',
              },
            ]}
          />
        </div>
      </div>

      {/* Row 4: Recent Activity / Transactions (span 8) + Pending Approvals (span 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 zk-card flex flex-col justify-between">
          <div className="card-hd">
            <div>
              <h3 className="card-title m-0">Recent Loan &amp; Ledger Activity</h3>
              <p className="m-0 mt-0.5 text-[12px]" style={{ color: 'var(--ink-500)' }}>
                Latest welfare applications and repayment progress
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(`${prefix}/repayments`)}
              className="zk-btn zk-btn-secondary zk-btn-sm"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {recentRows.length === 0 ? (
            <EmptyState
              icon={CircleDollarSign}
              title="No ledger activity yet"
              description="Submitted loan applications and repayments will appear here automatically."
              action={
                <button
                  type="button"
                  onClick={() => navigate(`${prefix}/loans`)}
                  className="zk-btn zk-btn-primary zk-btn-sm"
                >
                  Open Loan Management
                </button>
              }
            />
          ) : (
            <>
              <div className="mobile-table-hide tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Member</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRows.map((l: any) => {
                      const refId = String(l.id || '—');
                      const isCopied = copiedId === refId;
                      return (
                        <tr key={refId} style={{ height: 56 }}>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleCopyRef(refId)}
                              title="Click to copy reference"
                              className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 cursor-pointer text-[12px]"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--ink-700)',
                              }}
                            >
                              <span>{refId}</span>
                              {isCopied ? (
                                <Check size={12} style={{ color: 'var(--success)' }} />
                              ) : (
                                <Copy size={12} style={{ color: 'var(--ink-400)' }} />
                              )}
                            </button>
                          </td>
                          <td>
                            <div className="font-semibold text-[13.5px]" style={{ color: 'var(--ink-900)' }}>
                              {l.name || 'Member'}
                            </div>
                            {l.branch && (
                              <div className="text-[11.5px]" style={{ color: 'var(--ink-500)' }}>
                                {l.branch}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="zk-pill zk-pill-brand">
                              {l.purpose ? String(l.purpose).slice(0, 22) : 'Welfare Loan'}
                            </span>
                          </td>
                          <td className="text-[12.5px] whitespace-nowrap" style={{ color: 'var(--ink-500)' }}>
                            {formatDateIN(l.submittedDate || l.created_at)}
                          </td>
                          <td
                            className="text-right font-semibold tabular-nums whitespace-nowrap"
                            style={{
                              color:
                                l.status === 'completed'
                                  ? 'var(--success)'
                                  : 'var(--ink-900)',
                            }}
                          >
                            {formatINR(l.amt || 0)}
                          </td>
                          <td>
                            <StatusPill status={l.status || 'pending'} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mobile-card-list">
                {recentRows.map((l: any) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-[12px]"
                    style={{
                      background: 'var(--surface-muted)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[14px]" style={{ color: 'var(--ink-900)' }}>
                          {l.name}
                        </div>
                        <div
                          className="text-[11.5px]"
                          style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-500)' }}
                        >
                          {l.id}
                        </div>
                      </div>
                      <StatusPill status={l.status || 'pending'} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[13px]">
                      <span style={{ color: 'var(--ink-500)' }}>
                        {formatDateIN(l.submittedDate || l.created_at)}
                      </span>
                      <span className="font-bold tabular-nums" style={{ color: 'var(--ink-900)' }}>
                        {formatINR(l.amt || 0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Pending Approvals List */}
        <section className="xl:col-span-4 zk-card flex flex-col justify-between">
          <div>
            <div className="card-hd">
              <h3 className="card-title m-0">Pending Approvals</h3>
              <button
                type="button"
                onClick={() => navigate(`${prefix}/loans`)}
                className="border-0 bg-transparent text-[12.5px] font-semibold cursor-pointer p-0"
                style={{ color: 'var(--brand-700)' }}
              >
                View all ({pendingLoansList.length})
              </button>
            </div>

            {pendingLoansList.length === 0 ? (
              <EmptyState
                icon={ClipboardCheck}
                title="All caught up"
                description="There are no pending loan applications awaiting review."
              />
            ) : (
              <div className="space-y-2.5">
                {pendingLoansList.slice(0, 5).map((item: any) => {
                  const age = formatRelativeAge(item.submittedDate || item.created_at);
                  const initials = String(item.name || 'M')
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-[12px] transition-colors"
                      style={{
                        background: 'var(--surface-muted)',
                        border: '1px solid var(--divider)',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                          style={{ background: 'var(--brand-100)', color: 'var(--brand-800)' }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div
                            className="text-[13.5px] font-semibold truncate"
                            style={{ color: 'var(--ink-900)' }}
                          >
                            {item.name}
                          </div>
                          <div className="flex items-center gap-2 text-[11.5px] mt-0.5">
                            <span
                              className="font-semibold tabular-nums"
                              style={{ color: 'var(--ink-700)' }}
                            >
                              {formatINR(item.amt || 0)}
                            </span>
                            <span
                              className="inline-flex items-center gap-1"
                              style={{
                                color: age.isOver24h ? 'var(--warning)' : 'var(--ink-400)',
                                fontWeight: age.isOver24h ? 600 : 500,
                              }}
                            >
                              <Clock size={11} />
                              {age.label}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`${prefix}/loans`)}
                        className="zk-btn zk-btn-secondary zk-btn-sm shrink-0"
                        style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                      >
                        Review
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Row 5: Right-rail / Operational Widgets (only rendered from real data) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4">
          <EfficiencyGauge
            title="Collection Efficiency"
            percentage={collectionRate}
            targetLabel={`${formatINR(totalCollected)} of ${formatINR(totalDisbursed)} recovered`}
            actionLabel="Repayments Portal"
            onAction={() => navigate(`${prefix}/repayments`)}
          />
        </div>

        {hasWeekdayData && (
          <div className="xl:col-span-4">
            <WeekdayBarChart
              title="Busiest Activity Day"
              subtitle="Loan & donation volume by weekday"
              data={weekdayData}
            />
          </div>
        )}

        <section className={`${hasWeekdayData ? 'xl:col-span-4' : 'xl:col-span-8'} zk-card flex flex-col justify-between`}>
          <div>
            <div className="card-hd">
              <h3 className="card-title m-0">Inventory &amp; Logistics</h3>
              <button
                type="button"
                onClick={() => navigate(`${prefix}/inventory`)}
                className="border-0 bg-transparent text-[12.5px] font-semibold cursor-pointer p-0"
                style={{ color: 'var(--brand-700)' }}
              >
                Manage →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Catalog Items', value: formatCount(products.length), icon: Boxes, warn: false },
                { label: 'Low Stock', value: formatCount(lowStockCount), icon: PackageCheck, warn: lowStockCount > 0 },
                { label: 'Checked Out', value: formatCount(checkedOutUnits), icon: Share2, warn: false },
                { label: 'Total Kits', value: formatCount(kits.length), icon: Landmark, warn: false },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="p-3 rounded-[12px] flex items-center justify-between gap-2"
                    style={{ background: 'var(--surface-muted)', border: '1px solid var(--divider)' }}
                  >
                    <div>
                      <div className="text-[11.5px] font-medium" style={{ color: 'var(--ink-500)' }}>
                        {stat.label}
                      </div>
                      <div
                        className="text-[20px] font-bold tabular-nums mt-0.5"
                        style={{ color: stat.warn ? 'var(--danger)' : 'var(--ink-900)' }}
                      >
                        {stat.value}
                      </div>
                    </div>
                    <span
                      className="w-8 h-8 rounded-[9px] flex items-center justify-center shrink-0"
                      style={{
                        background: stat.warn ? 'var(--danger-bg)' : 'var(--brand-100)',
                        color: stat.warn ? 'var(--danger)' : 'var(--brand-700)',
                      }}
                    >
                      <Icon size={15} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function MemberDashboard({ profile, navigate }: any) {
  const [stats, setStats] = useState({
    filed: 0,
    pending: 0,
    dueWeek: 0,
    itemsHeld: 0,
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [overdueAlert, setOverdueAlert] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    async function loadStats() {
      if (!profile) return;
      try {
        setLoading(true);
        const memberId = profile.db_id || profile.id;

        const { count: filedCount } = await supabase
          .from('loans')
          .select('*', { count: 'exact', head: true })
          .eq('submitted_by_member_id', memberId);

        const { count: inboxCount } = await supabase
          .from('loan_requests')
          .select('*', { count: 'exact', head: true })
          .eq('referred_member_id', memberId)
          .eq('status', 'DRAFT_UNASSIGNED');

        const { count: pendingLoans } = await supabase
          .from('loans')
          .select('*', { count: 'exact', head: true })
          .eq('submitted_by_member_id', memberId)
          .in('workflow_status', ['PENDING_COORDINATOR_REVIEW', 'PENDING_APPROVAL_PANEL']);

        const { data: installments } = await supabase
          .from('repayment_installments')
          .select('*, loans!inner(*)')
          .eq('loans.submitted_by_member_id', memberId);

        let dueWeekCount = 0;
        let overdueCount = 0;
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);

        if (installments) {
          installments.forEach((inst: any) => {
            const dueDate = new Date(inst.due_date);
            const isPaid = inst.status === 'PAID';
            if (!isPaid) {
              if (dueDate >= today && dueDate <= nextWeek) {
                dueWeekCount++;
              }
              if (inst.status === 'OVERDUE' || dueDate < today) {
                overdueCount++;
              }
            }
          });
        }

        const { count: itemsCount } = await supabase
          .from('inventory_checkouts')
          .select('*', { count: 'exact', head: true })
          .eq('member_id', memberId)
          .in('status', ['active', 'overdue']);

        setStats({
          filed: filedCount || 0,
          pending: (inboxCount || 0) + (pendingLoans || 0),
          dueWeek: dueWeekCount,
          itemsHeld: itemsCount || 0,
        });
        setOverdueAlert(overdueCount);

        const { data: auditLogs } = await supabase
          .from('loan_audit_log')
          .select('*, loans!inner(*)')
          .eq('loans.submitted_by_member_id', memberId)
          .order('performed_at', { ascending: false })
          .limit(10);

        setRecentActivities(auditLogs || []);
      } catch (err) {
        console.error('Failed to load member dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [profile]);

  const handleCopyLink = () => {
    const link = `${window.location.origin}/request/${profile?.member_unique_code || 'MBR-N/A'}`;
    navigator.clipboard.writeText(link);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5">
      {overdueAlert > 0 && (
        <div className="notice-banner danger">
          <span className="text-[13.5px] font-semibold">
            You have {overdueAlert} repayment installment(s) currently overdue.
          </span>
          <button
            type="button"
            onClick={() => navigate('/member/dashboard/repayments')}
            className="zk-btn zk-btn-destructive zk-btn-sm"
          >
            Follow Up Now
          </button>
        </div>
      )}

      <PageHeader
        title={`Welcome, ${profile?.name || 'Member'}`}
        subtitle={`Helper Code: ${profile?.member_unique_code || 'MBR-N/A'} · Unit: ${profile?.branch || 'Central'}`}
        actions={
          <button type="button" onClick={handleCopyLink} className="zk-btn zk-btn-primary zk-btn-sm">
            {copySuccess ? <Check size={14} /> : <Copy size={14} />}
            <span>{copySuccess ? 'Link Copied' : 'Copy Share Link'}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Loans I Filed"
          value={formatCount(stats.filed)}
          numericValue={stats.filed}
          formatAnimated={(n) => formatCount(n)}
          icon={FileText}
          comparisonText="Total submitted"
          onClick={() => navigate('/member/dashboard/filed-loans')}
        />
        <StatCard
          label="Pending My Action"
          value={formatCount(stats.pending)}
          numericValue={stats.pending}
          formatAnimated={(n) => formatCount(n)}
          icon={Clock}
          comparisonText="Inbox & review queue"
          onClick={() => navigate('/member/dashboard/inbox')}
        />
        <StatCard
          label="Due This Week"
          value={formatCount(stats.dueWeek)}
          numericValue={stats.dueWeek}
          formatAnimated={(n) => formatCount(n)}
          icon={CircleDollarSign}
          comparisonText="Upcoming installments"
          onClick={() => navigate('/member/dashboard/repayments')}
        />
        <StatCard
          label="Inventory Held"
          value={formatCount(stats.itemsHeld)}
          numericValue={stats.itemsHeld}
          formatAnimated={(n) => formatCount(n)}
          icon={Boxes}
          comparisonText="Active checkouts"
          onClick={() => navigate('/member/dashboard/inventory')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { title: 'Requests Inbox', desc: 'Review public form submissions', path: '/member/dashboard/inbox', icon: Inbox },
          { title: 'Loans I Filed', desc: 'Track application progress', path: '/member/dashboard/filed-loans', icon: FileText },
          { title: 'New Application', desc: 'File on behalf of borrower', path: '/member/dashboard/apply', icon: Plus },
          { title: 'Repayments', desc: 'Record installments & EMI proof', path: '/member/dashboard/repayments', icon: CircleDollarSign },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.path}
              type="button"
              onClick={() => navigate(tile.path)}
              className="zk-card zk-card-lift text-left flex items-center gap-3.5 cursor-pointer"
            >
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{ background: 'var(--brand-100)', color: 'var(--brand-700)' }}
              >
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-[14px]" style={{ color: 'var(--ink-900)' }}>
                  {tile.title}
                </div>
                <div className="text-[12px] truncate" style={{ color: 'var(--ink-500)' }}>
                  {tile.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <section className="zk-card">
        <div className="card-hd">
          <h3 className="card-title m-0">Helper Activity Log</h3>
        </div>
        {recentActivities.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No recent activity"
            description="Loan actions and repayment milestones you participate in will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-[12px]"
                style={{
                  background: 'var(--surface-muted)',
                  borderLeft: '3px solid var(--brand-700)',
                }}
              >
                <div>
                  <div className="font-semibold text-[13.5px]" style={{ color: 'var(--ink-900)' }}>
                    {String(act.action || '').replace(/_/g, ' ')} — {act.loans?.requester_name || act.loans?.name}
                  </div>
                  {act.notes && (
                    <div className="text-[12px] mt-0.5" style={{ color: 'var(--ink-500)' }}>
                      {act.notes}
                    </div>
                  )}
                </div>
                <span className="text-[12px]" style={{ color: 'var(--ink-400)' }}>
                  {formatDateIN(act.performed_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
