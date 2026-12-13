import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  Calendar,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ClipboardPenLine,
  Download,
  Gift,
  HandHeart,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { localDb } from '../lib/localDb';
import { formatDateIN } from '../lib/format';
import { supabase } from '../lib/supabaseClient';
import { BrandCrescentWatermark, BrandLogo } from '../components/BrandLogo';
import { CommandPalette } from '../components/ui/CommandPalette';
import { RoleChip } from '../components/ui/StatusPill';

export type DateRangeKey = '7d' | '30d' | '90d' | '12m';

export interface ShellOutletContext {
  dateRange: DateRangeKey;
  setDateRange: (range: DateRangeKey) => void;
}

const DATE_RANGE_LABELS: Record<DateRangeKey, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  '12m': 'Last 12 months',
};

const SIDEBAR_COLLAPSED_KEY = 'zytuna_sidebar_collapsed';

const buildNav = (
  role: string,
  isPanelCoordinator: boolean,
  hasPermission: (perm: string) => boolean,
  pendingLoansCount: number,
) => {
  const showInventory =
    hasPermission('inventory.view') ||
    hasPermission('catalogue.view') ||
    hasPermission('barcode.view') ||
    hasPermission('scanner.use') ||
    hasPermission('checkout.view') ||
    hasPermission('missions.view');

  const showSahachari = role === 'super' || hasPermission('sahachari');
  const showDonations = role === 'super' || hasPermission('donations');

  const mainSection = {
    sec: 'Overview',
    items: [{ ic: LayoutDashboard, lbl: 'Dashboard', path: '' }],
  };

  const adminSectionItems: any[] = [];
  if (role === 'super') {
    adminSectionItems.push({ ic: ShieldCheck, lbl: 'Manage Admins', path: '/admins' });
  }
  if (role === 'super' || hasPermission('members.view')) {
    adminSectionItems.push({
      ic: Users,
      lbl: role === 'super' ? 'Members' : 'My Members',
      path: '/members',
    });
  }

  const loanItems: any[] = [];
  if (role === 'super' || hasPermission('loan')) {
    loanItems.push({
      ic: CircleDollarSign,
      lbl: 'Loan Management',
      path: '/loans',
      badge: pendingLoansCount > 0 ? pendingLoansCount : undefined,
    });
  }
  if (role === 'super' || hasPermission('loan') || hasPermission('checkout.view')) {
    loanItems.push({ ic: CalendarCheck, lbl: 'Repayments', path: '/repayments' });
  }

  const financeItems: any[] = [];
  if (showSahachari) {
    financeItems.push({ ic: HandHeart, lbl: 'Sahachari', path: '/sahachari' });
  }
  if (showDonations) {
    financeItems.push({ ic: Gift, lbl: 'Donations', path: '/donations' });
  }

  const inventoryItems: any[] = [];
  if (showInventory) {
    inventoryItems.push({ ic: Boxes, lbl: 'Inventory & Catalog', path: '/inventory' });
  }

  const reportItems: any[] = [];
  if (role === 'super' || hasPermission('reports.view')) {
    reportItems.push({ ic: BarChart3, lbl: 'Reports & Export', path: '/reports' });
  }
  if (role === 'super' || hasPermission('settings.view')) {
    reportItems.push({ ic: Settings, lbl: 'Settings', path: '/settings' });
  }

  if (role === 'super' || role === 'admin') {
    const adminNav: any[] = [mainSection];
    if (adminSectionItems.length > 0) {
      adminNav.push({ sec: 'People', items: adminSectionItems });
    }
    if (loanItems.length > 0 || financeItems.length > 0) {
      adminNav.push({ sec: 'Finance', items: [...loanItems, ...financeItems] });
    }
    if (inventoryItems.length > 0) {
      adminNav.push({ sec: 'Operations', items: inventoryItems });
    }
    if (reportItems.length > 0) {
      adminNav.push({ sec: 'System', items: reportItems });
    }
    return adminNav;
  }

  if (role === 'coordinator') {
    const items: any[] = [
      { ic: LayoutDashboard, lbl: 'Dashboard', path: '' },
      { ic: ClipboardPenLine, lbl: 'Review Queue', path: '/loans' },
    ];
    if (isPanelCoordinator) {
      items.push({ ic: Vote, lbl: 'Panel Votes', path: '/panel-votes' });
    }
    return [
      { sec: 'Overview', items },
      { sec: 'System', items: [{ ic: Settings, lbl: 'Settings', path: '/settings' }] },
    ];
  }

  const memberNav: any[] = [
    { sec: 'Overview', items: [{ ic: LayoutDashboard, lbl: 'My Dashboard', path: '' }] },
    {
      sec: 'Finance',
      items: [
        { ic: Inbox, lbl: 'Requests Inbox', path: '/inbox' },
        { ic: CircleDollarSign, lbl: 'Loans I Filed', path: '/filed-loans' },
        { ic: CalendarCheck, lbl: 'Repayments', path: '/repayments' },
        { ic: ClipboardPenLine, lbl: 'New Application', path: '/apply' },
        ...financeItems,
      ],
    },
  ];

  if (showInventory) {
    memberNav.push({ sec: 'Operations', items: inventoryItems });
  }

  const memberAccount: any[] = [{ ic: User, lbl: 'My Profile', path: '/profile' }];
  if (hasPermission('settings.view')) {
    memberAccount.push({ ic: Settings, lbl: 'Settings', path: '/settings' });
  }
  memberNav.push({ sec: 'System', items: memberAccount });

  return memberNav;
};

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, signOut, hasPermission } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRangeMenu, setShowRangeMenu] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const [dateRange, setDateRange] = useState<DateRangeKey>('30d');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activeCheckoutsCount, setActiveCheckoutsCount] = useState(0);
  const [pendingLoansCount, setPendingLoansCount] = useState(
    () => localDb.getLoans().filter((l: any) => l.status === 'pending').length,
  );
  const [isInventoryOpen, setIsInventoryOpen] = useState(
    location.pathname.includes('/inventory'),
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ⌘K / Ctrl+K global command palette shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const fetchNotifs = async () => {
    if (!profile) return;
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.db_id || profile.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setNotifications(data || []);
    } catch (err) {
      console.warn('Failed to load notifications:', err);
    }
  };

  const fetchActiveCheckoutsCount = async () => {
    if (!profile || (profile.role !== 'admin' && profile.role !== 'super')) return;
    try {
      const { count, error } = await supabase
        .from('inventory_checkouts')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');
      if (!error && count !== null) {
        setActiveCheckoutsCount(count);
      }
    } catch (e) {
      console.warn('Failed to load active checkouts count:', e);
    }
  };

  useEffect(() => {
    fetchNotifs();
    fetchActiveCheckoutsCount();
    const handleUpdate = () => {
      fetchNotifs();
      fetchActiveCheckoutsCount();
      setPendingLoansCount(
        localDb.getLoans().filter((l: any) => l.status === 'pending').length,
      );
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void fetchNotifs();
    };
    window.addEventListener('appDataUpdated', handleUpdate);
    window.addEventListener('focus', handleUpdate);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('appDataUpdated', handleUpdate);
      window.removeEventListener('focus', handleUpdate);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [profile]);

  useEffect(() => {
    if (location.pathname.includes('/inventory')) {
      setIsInventoryOpen(true);
    }
    setShowMoreSheet(false);
    setShowNotifs(false);
    setShowUserMenu(false);
    setShowRangeMenu(false);
  }, [location.pathname, location.search]);

  const role = profile?.role || 'member';
  const prefix =
    role === 'super'
      ? '/super-admin/dashboard'
      : role === 'admin'
      ? '/admin/dashboard'
      : role === 'coordinator'
      ? '/coordinator/dashboard'
      : '/member/dashboard';

  const nav = useMemo(
    () =>
      buildNav(
        role,
        profile?.is_panel_coordinator || false,
        hasPermission,
        pendingLoansCount,
      ),
    [role, profile?.is_panel_coordinator, hasPermission, pendingLoansCount],
  );

  const flatNavItems = useMemo(
    () =>
      nav.flatMap((g) =>
        g.items.map((item: any) => ({ lbl: item.lbl, path: item.path, sec: g.sec })),
      ),
    [nav],
  );

  const initials = (profile?.name || 'U')
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isActive = (path: string) =>
    path === ''
      ? location.pathname === prefix
      : location.pathname.startsWith(`${prefix}${path}`);

  const getPageTitle = () => {
    if (location.pathname === prefix) return 'Dashboard';
    const seg = location.pathname.split('/').pop() || '';
    const t: Record<string, string> = {
      admins: 'Manage Admins',
      members: 'Members',
      loans: 'Loan Management',
      repayments: 'Repayments',
      sahachari: 'Sahachari Aid',
      donations: 'Donations',
      reports: 'Reports & Export',
      settings: 'Settings',
      apply: 'New Application',
      inventory: 'Inventory & Catalog',
      inbox: 'Requests Inbox',
      'filed-loans': 'Loans I Filed',
      profile: 'My Profile',
      'panel-votes': 'Panel Votes',
      'file-new': 'File Loan Application',
    };
    return t[seg] || 'Overview';
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const markAllRead = async () => {
    if (!profile) return;
    try {
      await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', profile.db_id || profile.id)
        .is('read_at', null);
      fetchNotifs();
    } catch (e) {
      console.error(e);
    }
  };

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1200;
  const iconRail = isTablet || collapsed;
  const unreadCount = notifications.filter((n) => !n.read_at).length;
  const isNonProd = import.meta.env.MODE !== 'production';
  const showExportAction =
    (role === 'super' || hasPermission('reports.view')) &&
    (location.pathname === prefix || location.pathname.endsWith('/reports'));

  const mobileTabs =
    role === 'member'
      ? [
          { ic: LayoutDashboard, lbl: 'Dashboard', to: prefix, active: location.pathname === prefix },
          { ic: Inbox, lbl: 'Inbox', to: `${prefix}/inbox`, active: location.pathname.includes('/inbox') },
          { ic: CircleDollarSign, lbl: 'Loans', to: `${prefix}/filed-loans`, active: location.pathname.includes('/filed-loans') },
          { ic: CalendarCheck, lbl: 'Repayments', to: `${prefix}/repayments`, active: location.pathname.includes('/repayments') },
        ]
      : role === 'coordinator'
      ? [
          { ic: LayoutDashboard, lbl: 'Dashboard', to: prefix, active: location.pathname === prefix },
          { ic: ClipboardPenLine, lbl: 'Queue', to: `${prefix}/loans`, active: location.pathname.includes('/loans') },
          { ic: Vote, lbl: 'Votes', to: `${prefix}/panel-votes`, active: location.pathname.includes('/panel-votes') },
          { ic: Settings, lbl: 'Settings', to: `${prefix}/settings`, active: location.pathname.includes('/settings') },
        ]
      : [
          { ic: LayoutDashboard, lbl: 'Dashboard', to: prefix, active: location.pathname === prefix },
          { ic: Users, lbl: 'Members', to: `${prefix}/members`, active: location.pathname.includes('/members') },
          { ic: CircleDollarSign, lbl: 'Loans', to: `${prefix}/loans`, active: location.pathname.includes('/loans') },
          { ic: CalendarCheck, lbl: 'Repayments', to: `${prefix}/repayments`, active: location.pathname.includes('/repayments') },
        ];

  return (
    <div className="zk-canvas">
      <div
        className={`zk-frame ${iconRail && !isMobile ? 'is-collapsed' : ''} ${isMobile ? 'is-mobile' : ''}`}
      >
        {/* ─── SIDEBAR (Grid Child, never overlaps content) ─── */}
        {!isMobile && (
          <aside className="zk-sidebar" aria-label="Primary navigation">
            {/* Brand Lockup + Collapse Button */}
            <div
              className="flex items-center justify-between gap-2 px-4 shrink-0"
              style={{
                height: 72,
                borderBottom: '1px solid var(--border)',
              }}
            >
              <Link
                to={prefix}
                className="no-underline flex items-center min-w-0"
                aria-label="Zytuna Knowledge Club Dashboard"
              >
                <BrandLogo size={36} collapsed={iconRail} />
              </Link>
              {!isTablet && (
                <button
                  type="button"
                  onClick={toggleCollapse}
                  className="zk-icon-btn shrink-0"
                  style={{ width: 32, height: 32 }}
                  title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
                </button>
              )}
            </div>

            {/* Grouped Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 zk-scroll">
              {nav.map((group) => (
                <div key={group.sec} className="space-y-1">
                  {!iconRail && (
                    <div
                      className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.08em]"
                      style={{ color: 'var(--ink-400)' }}
                    >
                      {group.sec}
                    </div>
                  )}
                  {group.items.map((item: any) => {
                    const Icon = item.ic;
                    const active = isActive(item.path);

                    if (item.path === '/inventory') {
                      const inventorySubItems =
                        role === 'member'
                          ? [
                              { lbl: 'Product Catalog', tab: 'catalogue' },
                              { lbl: 'My Items & Leases', tab: 'checkouts' },
                            ]
                          : [
                              { lbl: 'Product Catalog', tab: 'catalogue' },
                              { lbl: 'Barcode Manager', tab: 'barcodes' },
                              { lbl: 'Scanner (Check-in/out)', tab: 'scanner' },
                              { lbl: 'Checked Out', tab: 'checkouts', badge: activeCheckoutsCount },
                              { lbl: 'Mission Packages', tab: 'missions' },
                              { lbl: 'Inventory Report', tab: 'reports' },
                              { lbl: 'Settings', tab: 'settings' },
                            ];

                      return (
                        <div key={item.path} className="space-y-1">
                          <button
                            type="button"
                            onClick={() =>
                              iconRail
                                ? navigate(`${prefix}/inventory`)
                                : setIsInventoryOpen((v) => !v)
                            }
                            title={iconRail ? item.lbl : undefined}
                            className={`zk-nav-item ${active ? 'is-active' : ''}`}
                            style={{
                              justifyContent: iconRail ? 'center' : 'space-between',
                              padding: iconRail ? '0' : '0 12px',
                            }}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                              {!iconRail && <span className="truncate">{item.lbl}</span>}
                            </span>
                            {!iconRail && (
                              <ChevronRight
                                size={15}
                                style={{
                                  transform: isInventoryOpen ? 'rotate(90deg)' : 'none',
                                  transition: 'transform 160ms ease',
                                  color: 'var(--ink-400)',
                                }}
                              />
                            )}
                          </button>

                          {isInventoryOpen && !iconRail && (
                            <div
                              className="ml-5 pl-3 space-y-0.5"
                              style={{ borderLeft: '1.5px solid var(--border)' }}
                            >
                              {inventorySubItems.map((sub) => {
                                const subPath = `/inventory?tab=${sub.tab}`;
                                const isSubActive =
                                  location.pathname.startsWith(`${prefix}/inventory`) &&
                                  (location.search === `?tab=${sub.tab}` ||
                                    (sub.tab === 'catalogue' && !location.search));
                                return (
                                  <Link
                                    key={sub.tab}
                                    to={`${prefix}${subPath}`}
                                    className="flex items-center justify-between px-2.5 py-1.5 rounded-[8px] text-[12.5px] font-medium no-underline transition-colors"
                                    style={{
                                      background: isSubActive ? 'var(--brand-100)' : 'transparent',
                                      color: isSubActive ? 'var(--brand-800)' : 'var(--ink-500)',
                                      fontWeight: isSubActive ? 600 : 500,
                                    }}
                                  >
                                    <span className="truncate">{sub.lbl}</span>
                                    {sub.badge !== undefined && sub.badge > 0 && (
                                      <span
                                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums"
                                        style={{ background: 'var(--brand-700)', color: '#fff' }}
                                      >
                                        {sub.badge}
                                      </span>
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.path || 'index'}
                        to={`${prefix}${item.path}`}
                        title={iconRail ? item.lbl : undefined}
                        className={`zk-nav-item ${active ? 'is-active' : ''}`}
                        style={{
                          justifyContent: iconRail ? 'center' : 'space-between',
                          padding: iconRail ? '0' : '0 12px',
                        }}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                          {!iconRail && <span className="truncate">{item.lbl}</span>}
                        </span>
                        {!iconRail && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums"
                            style={{
                              background: active ? 'var(--brand-700)' : 'var(--brand-100)',
                              color: active ? '#FFFFFF' : 'var(--brand-800)',
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>

            {/* Bottom Help Card + Account Row */}
            <div className="p-3 space-y-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
              {!iconRail ? (
                <div
                  className="relative overflow-hidden rounded-[16px] p-4 text-white"
                  style={{ background: 'var(--grad-hero)' }}
                >
                  <BrandCrescentWatermark />
                  <div className="relative z-10">
                    <div className="text-[14px] font-semibold leading-snug">Need a hand?</div>
                    <p
                      className="mt-1 mb-3 text-[12px] leading-relaxed"
                      style={{ color: 'rgba(255, 255, 255, 0.86)' }}
                    >
                      Guides &amp; operational support for your unit.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSupportModal(true)}
                      className="w-full h-8 rounded-[9px] border-0 bg-white font-semibold text-[12.5px] cursor-pointer transition-opacity hover:opacity-95"
                      style={{ color: 'var(--brand-800)' }}
                    >
                      Support &amp; Guide
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSupportModal(true)}
                  title="Support & Guide"
                  aria-label="Support & Guide"
                  className="zk-icon-btn w-full"
                >
                  <HelpCircle size={18} />
                </button>
              )}

              {/* Account Row in Sidebar */}
              <div
                className={`flex items-center ${iconRail ? 'justify-center' : 'justify-between'} gap-2 p-2 rounded-[12px]`}
                style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[12.5px] text-white shrink-0"
                    style={{ background: 'var(--brand-700)' }}
                  >
                    {initials}
                  </div>
                  {!iconRail && (
                    <div className="min-w-0">
                      <div
                        className="text-[13px] font-semibold truncate"
                        style={{ color: 'var(--ink-900)' }}
                      >
                        {profile?.name || 'Portal User'}
                      </div>
                      <div className="mt-0.5">
                        <RoleChip role={role} />
                      </div>
                    </div>
                  )}
                </div>
                {!iconRail && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign out"
                    aria-label="Sign out"
                    className="zk-icon-btn shrink-0"
                    style={{ width: 32, height: 32, color: 'var(--danger)' }}
                  >
                    <LogOut size={15} />
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* ─── WORKSPACE COLUMN ─── */}
        <div className="zk-workspace">
          {/* Topbar */}
          <header
            className="zk-topbar"
            style={{ padding: windowWidth < 1024 ? '0 16px' : undefined }}
          >
            {/* Left: Mobile Logo or Desktop Page Title + Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              {isMobile && (
                <Link to={prefix} className="no-underline flex items-center shrink-0">
                  <BrandLogo size={30} showWordmark={false} />
                </Link>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="font-bold truncate"
                    style={{ fontSize: isMobile ? 16 : 18, color: 'var(--ink-900)' }}
                  >
                    {getPageTitle()}
                  </span>
                  {isNonProd && windowWidth >= 1024 && (
                    <span className="zk-pill zk-pill-warning shrink-0" style={{ fontSize: 11, padding: '2px 8px' }}>
                      Preview
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Center: Global Search Pill */}
            {!isMobile && (
              <button
                type="button"
                onClick={() => setShowCommandPalette(true)}
                className="flex items-center justify-between gap-2 px-3 h-10 rounded-[10px] border cursor-pointer transition-colors shrink-0"
                style={{
                  width: windowWidth >= 1200 ? 320 : windowWidth >= 960 ? 220 : 170,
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
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--ink-500)',
                  }}
                >
                  ⌘K
                </kbd>
              </button>
            )}

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {isMobile && (
                <button
                  type="button"
                  onClick={() => setShowCommandPalette(true)}
                  className="zk-icon-btn"
                  aria-label="Search"
                >
                  <Search size={17} />
                </button>
              )}

              {/* Date-range pill */}
              {!isMobile && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowRangeMenu((v) => !v)}
                    className="zk-btn zk-btn-secondary zk-btn-sm"
                    style={{ height: 38 }}
                  >
                    <Calendar size={14} style={{ color: 'var(--brand-700)' }} />
                    <span>{windowWidth >= 960 ? DATE_RANGE_LABELS[dateRange] : dateRange.toUpperCase()}</span>
                    <ChevronDown size={14} style={{ color: 'var(--ink-400)' }} />
                  </button>
                  {showRangeMenu && (
                    <div
                      className="absolute right-0 mt-2 w-44 rounded-[12px] p-1.5 z-50"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        boxShadow: 'var(--shadow-lift)',
                      }}
                    >
                      {(Object.keys(DATE_RANGE_LABELS) as DateRangeKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setDateRange(key);
                            setShowRangeMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-[8px] border-0 text-[13px] font-medium cursor-pointer"
                          style={{
                            background: dateRange === key ? 'var(--brand-100)' : 'transparent',
                            color: dateRange === key ? 'var(--brand-800)' : 'var(--ink-700)',
                          }}
                        >
                          {DATE_RANGE_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Light / Dark Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="zk-icon-btn"
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifs((v) => !v)}
                  className="zk-icon-btn"
                  aria-label="Notifications"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white tabular-nums"
                      style={{ background: 'var(--danger)' }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div
                    className="absolute right-0 mt-2 w-[320px] rounded-[16px] overflow-hidden z-50"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      boxShadow: 'var(--shadow-frame)',
                    }}
                  >
                    <div
                      className="flex items-center justify-between px-4 py-3"
                      style={{ borderBottom: '1px solid var(--border)' }}
                    >
                      <span className="text-[13.5px] font-bold" style={{ color: 'var(--ink-900)' }}>
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="border-0 bg-transparent text-[12px] font-semibold cursor-pointer"
                        style={{ color: 'var(--brand-700)' }}
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-[340px] overflow-y-auto zk-scroll">
                      {notifications.length === 0 ? (
                        <div className="py-8 px-4 text-center text-[13px]" style={{ color: 'var(--ink-500)' }}>
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className="px-4 py-3"
                            style={{
                              borderBottom: '1px solid var(--divider)',
                              background: n.read_at ? 'transparent' : 'var(--brand-50)',
                            }}
                          >
                            <div
                              className="text-[13px] leading-snug"
                              style={{
                                color: 'var(--ink-900)',
                                fontWeight: n.read_at ? 400 : 600,
                              }}
                            >
                              {n.message}
                            </div>
                            <div className="text-[11px] mt-1" style={{ color: 'var(--ink-400)' }}>
                              {formatDateIN(n.created_at)}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Avatar Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu((v) => !v)}
                  className="flex items-center gap-2 p-0.5 rounded-full border cursor-pointer bg-transparent"
                  style={{ borderColor: 'var(--border)' }}
                  aria-label="Account menu"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-[12.5px] text-white"
                    style={{ background: 'var(--brand-700)' }}
                  >
                    {initials}
                  </div>
                </button>
                {showUserMenu && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-[14px] p-2 z-50"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      boxShadow: 'var(--shadow-frame)',
                    }}
                  >
                    <div className="px-2.5 py-2 mb-1" style={{ borderBottom: '1px solid var(--divider)' }}>
                      <div className="text-[13px] font-bold truncate" style={{ color: 'var(--ink-900)' }}>
                        {profile?.name || 'User'}
                      </div>
                      <div className="text-[11.5px] truncate" style={{ color: 'var(--ink-500)' }}>
                        {profile?.email || ''}
                      </div>
                    </div>
                    {role === 'member' && (
                      <button
                        type="button"
                        onClick={() => navigate(`${prefix}/profile`)}
                        className="w-full text-left px-2.5 py-2 rounded-[8px] border-0 bg-transparent text-[13px] font-medium cursor-pointer flex items-center gap-2"
                        style={{ color: 'var(--ink-700)' }}
                      >
                        <User size={14} /> My Profile
                      </button>
                    )}
                    {(role === 'super' || role === 'coordinator' || hasPermission('settings.view')) && (
                      <button
                        type="button"
                        onClick={() => navigate(`${prefix}/settings`)}
                        className="w-full text-left px-2.5 py-2 rounded-[8px] border-0 bg-transparent text-[13px] font-medium cursor-pointer flex items-center gap-2"
                        style={{ color: 'var(--ink-700)' }}
                      >
                        <Settings size={14} /> Settings
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-2.5 py-2 rounded-[8px] border-0 bg-transparent text-[13px] font-semibold cursor-pointer flex items-center gap-2"
                      style={{ color: 'var(--danger)' }}
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>

              {/* Primary Export Button */}
              {showExportAction && !isMobile && (
                <button
                  type="button"
                  onClick={() => navigate(`${prefix}/reports`)}
                  className="zk-btn zk-btn-primary zk-btn-sm"
                  style={{ height: 38 }}
                >
                  <Download size={14} />
                  <span>Export</span>
                </button>
              )}
            </div>
          </header>

          {/* Main Scrollable Content */}
          <main className="zk-content zk-scroll">
            <div className="zk-content-inner">
              <Outlet context={{ dateRange, setDateRange } satisfies ShellOutletContext} />
            </div>
          </main>
        </div>
      </div>

      {/* ─── MOBILE BOTTOM NAVIGATION + MORE SHEET (<768px) ─── */}
      {isMobile && (
        <>
          <nav
            aria-label="Mobile bottom navigation"
            className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 items-center"
            style={{
              height: 'calc(64px + env(safe-area-inset-bottom, 0px))',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              background: 'var(--surface)',
              borderTop: '1px solid var(--border)',
              boxShadow: '0 -6px 24px rgba(15, 42, 49, 0.08)',
            }}
          >
            {mobileTabs.map((t) => {
              const Icon = t.ic;
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className="flex flex-col items-center justify-center gap-1 min-h-[44px] no-underline"
                  style={{ color: t.active ? 'var(--brand-700)' : 'var(--ink-400)' }}
                >
                  <Icon size={20} strokeWidth={t.active ? 2.2 : 1.75} />
                  <span className="text-[10.5px] font-semibold">{t.lbl}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setShowMoreSheet(true)}
              className="flex flex-col items-center justify-center gap-1 min-h-[44px] border-0 bg-transparent cursor-pointer"
              style={{ color: showMoreSheet ? 'var(--brand-700)' : 'var(--ink-400)' }}
            >
              <MoreHorizontal size={20} />
              <span className="text-[10.5px] font-semibold">More</span>
            </button>
          </nav>

          {showMoreSheet && (
            <div
              className="fixed inset-0 z-[1000] flex items-end"
              style={{ background: 'var(--overlay)' }}
              onClick={() => setShowMoreSheet(false)}
            >
              <div
                className="w-full rounded-t-[24px] p-5 max-h-[82vh] overflow-y-auto zk-scroll"
                style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <BrandLogo size={30} />
                  <button
                    type="button"
                    onClick={() => setShowMoreSheet(false)}
                    className="zk-icon-btn"
                    aria-label="Close menu"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-4">
                  {nav.map((g) => (
                    <div key={g.sec}>
                      <div
                        className="text-[11px] font-bold uppercase tracking-wider mb-1.5 px-2"
                        style={{ color: 'var(--ink-400)' }}
                      >
                        {g.sec}
                      </div>
                      <div className="space-y-1">
                        {g.items.map((item: any) => {
                          const Icon = item.ic;
                          return (
                            <Link
                              key={item.path}
                              to={`${prefix}${item.path}`}
                              className={`zk-nav-item min-h-[44px] ${isActive(item.path) ? 'is-active' : ''}`}
                            >
                              <Icon size={18} />
                              <span>{item.lbl}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="zk-btn zk-btn-destructive w-full mt-2"
                    style={{ height: 44 }}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Command Palette */}
      <CommandPalette
        open={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        navItems={flatNavItems}
        members={localDb.getUsers()}
        loans={localDb.getLoans()}
        prefix={prefix}
        onNavigate={(to) => navigate(to)}
      />

      {/* Support Modal */}
      {showSupportModal && (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          aria-label="Portal support and guidance"
          onClick={() => setShowSupportModal(false)}
        >
          <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="modal-title">Zytuna Support &amp; Quick Guide</div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowSupportModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body space-y-3 text-[13.5px]" style={{ color: 'var(--ink-700)' }}>
              <p className="m-0">
                Use <strong>⌘K</strong> (or <strong>Ctrl+K</strong>) anywhere to jump to members, loans, or portal sections.
              </p>
              <div
                className="p-3.5 rounded-[12px]"
                style={{ background: 'var(--brand-50)', border: '1px solid var(--brand-100)' }}
              >
                <div className="font-semibold text-[13px]" style={{ color: 'var(--brand-900)' }}>
                  Need administrative assistance?
                </div>
                <div className="text-[12.5px] mt-1" style={{ color: 'var(--ink-600)' }}>
                  Review unit settings or contact your Super Admin for role permissions and repayment adjustments.
                </div>
              </div>
            </div>
            <div className="modal-foot">
              {(role === 'super' || role === 'coordinator' || hasPermission('settings.view')) && (
                <button
                  type="button"
                  className="zk-btn zk-btn-primary zk-btn-sm"
                  onClick={() => {
                    setShowSupportModal(false);
                    navigate(`${prefix}/settings`);
                  }}
                >
                  Open Settings
                </button>
              )}
              <button
                type="button"
                className="zk-btn zk-btn-secondary zk-btn-sm"
                onClick={() => setShowSupportModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
