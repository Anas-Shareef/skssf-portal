import React, { useEffect, useState } from 'react';
import {
  Bell,
  Boxes,
  Calendar,
  CalendarCheck,
  CircleDollarSign,
  Download,
  HandHeart,
  HelpCircle,
  LayoutDashboard,
  Moon,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BrandCrescentWatermark, BrandLogo } from '../components/BrandLogo';
import { useTheme } from '../contexts/ThemeContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { RoleChip, StatusPill } from '../components/ui/StatusPill';
import { AreaTrendChart } from '../components/charts/AreaTrendChart';
import { FundDonutChart } from '../components/charts/FundDonutChart';
import { EfficiencyGauge } from '../components/charts/EfficiencyGauge';
import { WeekdayBarChart } from '../components/charts/WeekdayBarChart';
import { formatINR } from '../lib/format';

const SWATCHES = [
  { name: '--brand-950', var: 'var(--brand-950)', hex: '#063F47' },
  { name: '--brand-900', var: 'var(--brand-900)', hex: '#07515D' },
  { name: '--brand-800', var: 'var(--brand-800)', hex: '#075F6D' },
  { name: '--brand-700', var: 'var(--brand-700)', hex: '#0E7382' },
  { name: '--brand-600', var: 'var(--brand-600)', hex: '#218FA0' },
  { name: '--brand-500', var: 'var(--brand-500)', hex: '#51BBCE' },
  { name: '--brand-400', var: 'var(--brand-400)', hex: '#72CBD8' },
  { name: '--brand-100', var: 'var(--brand-100)', hex: '#E4F5F7' },
  { name: '--brand-50', var: 'var(--brand-50)', hex: '#F3FAFB' },
];

const FUND_SWATCHES = [
  { name: 'Repayments (--fund-wallet)', var: 'var(--fund-wallet)', hex: '#0E7382' },
  { name: 'Loans (--fund-chit)', var: 'var(--fund-chit)', hex: '#51BBCE' },
  { name: 'Emergency/Don (--fund-emergency)', var: 'var(--fund-emergency)', hex: '#E0A030' },
  { name: 'Campaigns (--fund-zythuna)', var: 'var(--fund-zythuna)', hex: '#4A5FC1' },
];

export default function StyleGuide() {
  const { theme, toggleTheme } = useTheme();
  const [period, setPeriod] = useState('30d');
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1200;

  return (
    <div className="zk-canvas">
      <div className={`zk-frame ${isTablet ? 'is-collapsed' : ''} ${isMobile ? 'is-mobile' : ''}`}>
        {/* Sidebar Preview */}
        {!isMobile && (
          <aside className="zk-sidebar">
            <div
              className={`flex items-center ${isTablet ? 'justify-center px-2' : 'justify-between px-4'} shrink-0`}
              style={{ height: 72, borderBottom: '1px solid var(--border)' }}
            >
              <BrandLogo size={36} collapsed={isTablet} />
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 zk-scroll">
              <div className="space-y-1">
                {!isTablet && (
                  <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink-400)' }}>
                    Overview
                  </div>
                )}
                {[
                  { ic: LayoutDashboard, lbl: 'Dashboard', active: true },
                  { ic: Users, lbl: 'Members', active: false },
                  { ic: CircleDollarSign, lbl: 'Loan Management', active: false, badge: 4 },
                  { ic: CalendarCheck, lbl: 'Repayments', active: false },
                ].map((item) => {
                  const Icon = item.ic;
                  return (
                    <button
                      key={item.lbl}
                      type="button"
                      title={isTablet ? item.lbl : undefined}
                      className={`zk-nav-item ${item.active ? 'is-active' : ''}`}
                      style={{
                        justifyContent: isTablet ? 'center' : 'flex-start',
                        padding: isTablet ? '0' : '0 12px',
                      }}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!isTablet && <span className="truncate">{item.lbl}</span>}
                      {!isTablet && item.badge && (
                        <span
                          className="ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold"
                          style={{ background: 'var(--brand-100)', color: 'var(--brand-800)' }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                {!isTablet && (
                  <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--ink-400)' }}>
                    Operations
                  </div>
                )}
                {[
                  { ic: HandHeart, lbl: 'Sahachari' },
                  { ic: Boxes, lbl: 'Inventory' },
                  { ic: ShieldCheck, lbl: 'Admins' },
                  { ic: Settings, lbl: 'Settings' },
                ].map((item) => {
                  const Icon = item.ic;
                  return (
                    <button
                      key={item.lbl}
                      type="button"
                      title={isTablet ? item.lbl : undefined}
                      className="zk-nav-item"
                      style={{
                        justifyContent: isTablet ? 'center' : 'flex-start',
                        padding: isTablet ? '0' : '0 12px',
                      }}
                    >
                      <Icon size={18} className="shrink-0" />
                      {!isTablet && <span className="truncate">{item.lbl}</span>}
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
              {!isTablet ? (
                <div className="relative overflow-hidden rounded-[16px] p-4 text-white" style={{ background: 'var(--grad-hero)' }}>
                  <BrandCrescentWatermark />
                  <div className="relative z-10">
                    <div className="text-[14px] font-semibold">Need a hand?</div>
                    <p className="mt-1 mb-3 text-[12px]" style={{ color: 'rgba(255,255,255,0.86)' }}>
                      Guides &amp; operational support for your unit.
                    </p>
                    <button
                      type="button"
                      className="w-full h-8 rounded-[9px] border-0 bg-white font-semibold text-[12.5px]"
                      style={{ color: 'var(--brand-800)' }}
                    >
                      Support &amp; Guide
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="zk-icon-btn w-full" aria-label="Support and guide">
                  <HelpCircle size={18} />
                </button>
              )}
            </div>
          </aside>
        )}

        {/* Workspace Preview */}
        <div className="zk-workspace">
          <header
            className="zk-topbar"
            style={{ padding: windowWidth < 1024 && !isMobile ? '0 16px' : undefined }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isMobile && <BrandLogo size={28} showWordmark={false} />}
              <span
                className="font-bold truncate"
                style={{ fontSize: isMobile ? 16 : 18, color: 'var(--ink-900)' }}
              >
                Design System
              </span>
              {windowWidth >= 1200 && (
                <span className="zk-pill zk-pill-brand shrink-0">Calm Ledger · Teal</span>
              )}
            </div>

            {!isMobile && (
              <div
                className="flex items-center justify-between gap-2 px-3 h-10 rounded-[10px] border shrink-0"
                style={{
                  width: windowWidth >= 1200 ? 300 : windowWidth >= 960 ? 200 : 160,
                  background: 'var(--surface-muted)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink-400)',
                }}
              >
                <span className="flex items-center gap-2 text-[13px] truncate">
                  <Search size={15} className="shrink-0" />
                  <span className="truncate">Search...</span>
                </span>
                <kbd
                  className="px-1.5 py-0.5 rounded text-[11px] font-semibold shrink-0"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--ink-500)' }}
                >
                  ⌘K
                </kbd>
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {isMobile && (
                <button type="button" className="zk-icon-btn" aria-label="Search">
                  <Search size={17} />
                </button>
              )}
              {!isMobile && (
                <span className="zk-btn zk-btn-secondary zk-btn-sm">
                  <Calendar size={14} style={{ color: 'var(--brand-700)' }} /> {windowWidth >= 960 ? 'Last 30 days' : '30D'}
                </span>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                className="zk-icon-btn"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <button type="button" className="zk-icon-btn" aria-label="Notifications">
                <Bell size={17} />
              </button>
              {!isMobile && (
                <button type="button" className="zk-btn zk-btn-primary zk-btn-sm">
                  <Download size={14} /> Export
                </button>
              )}
            </div>
          </header>

          <main className="zk-content zk-scroll">
            <div className="zk-content-inner space-y-6">
              <PageHeader
                title="Zytuna Design System"
                subtitle="Tokens, typography, status pills, KPI stat cards, and interactive charts"
              />

              {/* KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard
                  label="Total Members"
                  value="1,284"
                  icon={Users}
                  delta={{ value: '+6.4%', direction: 'up' }}
                  comparisonText="vs 1,206 last period"
                />
                <StatCard
                  label="Total Disbursed"
                  value="₹14.82L"
                  tooltipValue={formatINR(1482500)}
                  icon={Wallet}
                  delta={{ value: '+12.1%', direction: 'up' }}
                  comparisonText="vs ₹13.22L last period"
                  footer={<span>Recovered ₹9.40L · Pending ₹1.20L</span>}
                />
                <StatCard
                  label="Total Collections"
                  value="₹9.40L"
                  tooltipValue={formatINR(940250)}
                  icon={TrendingUp}
                  delta={{ value: '+8.3%', direction: 'up' }}
                  comparisonText="vs ₹8.68L last period"
                  sparkline={[18, 22, 20, 28, 32, 30, 39]}
                />
                <StatCard
                  label="Donations Pool"
                  value="₹3.15L"
                  tooltipValue={formatINR(315000)}
                  icon={HandHeart}
                  delta={null}
                  comparisonText="No previous period"
                />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-8">
                  <AreaTrendChart
                    title="Collections vs Disbursals"
                    headlineValue="₹9.40L"
                    headlineTooltip={formatINR(940250)}
                    delta={{ value: '+8.3%', direction: 'up' }}
                    comparisonLabel="vs previous period"
                    points={[
                      { label: '1 Nov', primary: 110000, secondary: 85000 },
                      { label: '8 Nov', primary: 145000, secondary: 120000 },
                      { label: '15 Nov', primary: 132000, secondary: 108000 },
                      { label: '22 Nov', primary: 184000, secondary: 140000 },
                      { label: '29 Nov', primary: 215000, secondary: 155000 },
                      { label: '6 Dec', primary: 248000, secondary: 170000 },
                    ]}
                    periods={[
                      { key: '7d', label: '7D' },
                      { key: '30d', label: '30D' },
                      { key: '90d', label: '90D' },
                      { key: '12m', label: '12M' },
                    ]}
                    activePeriod={period}
                    onPeriodChange={setPeriod}
                    segments={[
                      { label: 'Collections', value: formatINR(940250), sublabel: 'Repayments & aid', accentColor: 'var(--brand-700)' },
                      { label: 'Disbursals', value: formatINR(778000), sublabel: 'Approved loans', accentColor: 'var(--ink-400)' },
                      { label: 'Outstanding', value: formatINR(542250), sublabel: 'Active receivable', accentColor: 'var(--fund-emergency)' },
                    ]}
                  />
                </div>
                <div className="xl:col-span-4">
                  <FundDonutChart
                    title="Fund Distribution"
                    centerCaption="Total funds"
                    slices={[
                      { id: 'w', label: 'Repayments Recovered', amount: 940250, color: 'var(--fund-wallet)' },
                      { id: 'c', label: 'Active Outstanding', amount: 542250, color: 'var(--fund-chit)' },
                      { id: 'e', label: 'Donations Pool', amount: 315000, color: 'var(--fund-emergency)' },
                      { id: 'z', label: 'Campaign Funds', amount: 185000, color: 'var(--fund-zythuna)' },
                    ]}
                  />
                </div>
              </div>

              {/* Right-rail widgets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <EfficiencyGauge
                  title="Collection Efficiency"
                  percentage={78}
                  targetLabel="On track for 85% target"
                  actionLabel="View repayments"
                />
                <WeekdayBarChart
                  title="Busiest Activity Day"
                  subtitle="Volume across the week"
                  data={[
                    { day: 'Sun', amount: 42000, count: 3 },
                    { day: 'Mon', amount: 68000, count: 5 },
                    { day: 'Tue', amount: 124000, count: 9 },
                    { day: 'Wed', amount: 54000, count: 4 },
                    { day: 'Thu', amount: 79000, count: 6 },
                    { day: 'Fri', amount: 91000, count: 7 },
                    { day: 'Sat', amount: 61000, count: 4 },
                  ]}
                />
              </div>

              {/* Tokens & Components */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="zk-card space-y-4">
                  <h3 className="card-title m-0">Brand &amp; Fund Palette</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                    {SWATCHES.map((s) => (
                      <div key={s.name} className="space-y-1">
                        <div className="h-11 rounded-[10px] border" style={{ background: s.var, borderColor: 'var(--border)' }} />
                        <div className="text-[11px] font-semibold truncate" style={{ color: 'var(--ink-900)' }}>{s.name}</div>
                        <div className="text-[10.5px]" style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-500)' }}>{s.hex}</div>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2" style={{ borderTop: '1px solid var(--divider)' }}>
                    {FUND_SWATCHES.map((s) => (
                      <div key={s.name} className="space-y-1">
                        <div className="h-9 rounded-[10px]" style={{ background: s.var }} />
                        <div className="text-[11px] font-medium truncate" style={{ color: 'var(--ink-700)' }}>{s.name}</div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="zk-card space-y-4">
                  <h3 className="card-title m-0">Buttons, Inputs, Pills &amp; Roles</h3>
                  <div className="flex flex-wrap gap-2.5">
                    <button type="button" className="zk-btn zk-btn-primary">Primary Action</button>
                    <button type="button" className="zk-btn zk-btn-secondary">Secondary</button>
                    <button type="button" className="zk-btn zk-btn-ghost">Ghost</button>
                    <button type="button" className="zk-btn zk-btn-destructive">Destructive</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusPill status="completed" />
                    <StatusPill status="pending" />
                    <StatusPill status="rejected" />
                    <StatusPill status="reversed" />
                    <StatusPill status="locked" />
                    <StatusPill status="info" label="Disbursed" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <RoleChip role="super" />
                    <RoleChip role="admin" />
                    <RoleChip role="coordinator" />
                    <RoleChip role="member" />
                  </div>
                  <input className="zk-input" placeholder="Sample input field (height 40px, radius 10px)" readOnly />
                </section>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Nav Preview */}
      {isMobile && (
        <nav
          aria-label="Mobile bottom navigation"
          className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 items-center"
          style={{
            height: 64,
            background: 'var(--surface)',
            borderTop: '1px solid var(--border)',
            boxShadow: '0 -6px 24px rgba(15, 42, 49, 0.08)',
          }}
        >
          {[
            { ic: LayoutDashboard, lbl: 'Dashboard', active: true },
            { ic: Users, lbl: 'Members', active: false },
            { ic: CircleDollarSign, lbl: 'Loans', active: false },
            { ic: CalendarCheck, lbl: 'Repayments', active: false },
            { ic: MoreHorizontal, lbl: 'More', active: false },
          ].map((t) => {
            const Icon = t.ic;
            return (
              <span
                key={t.lbl}
                className="flex flex-col items-center justify-center gap-1 min-h-[44px]"
                style={{ color: t.active ? 'var(--brand-700)' : 'var(--ink-400)' }}
              >
                <Icon size={20} strokeWidth={t.active ? 2.2 : 1.75} />
                <span className="text-[10.5px] font-semibold">{t.lbl}</span>
              </span>
            );
          })}
        </nav>
      )}
    </div>
  );
}
