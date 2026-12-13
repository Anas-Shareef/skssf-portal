import React from 'react';
import { AlertTriangle, Inbox, RefreshCw, ShieldAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6">
      <div
        className="flex items-center justify-center mb-3"
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          background: 'var(--brand-50)',
          color: 'var(--brand-700)',
          border: '1px solid var(--brand-100)',
        }}
      >
        <Icon size={22} />
      </div>
      <div className="font-semibold text-[15px]" style={{ color: 'var(--ink-900)' }}>
        {title}
      </div>
      <p className="mt-1 mb-0 max-w-sm text-[13px]" style={{ color: 'var(--ink-500)' }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  description = 'Something went wrong while syncing with the server. Please try again.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="zk-card flex flex-col items-center justify-center text-center py-10 px-6">
      <div
        className="flex items-center justify-center mb-3"
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
        }}
      >
        <AlertTriangle size={22} />
      </div>
      <div className="font-semibold text-[15px]" style={{ color: 'var(--ink-900)' }}>
        {title}
      </div>
      <p className="mt-1 mb-0 max-w-sm text-[13px]" style={{ color: 'var(--ink-500)' }}>
        {description}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="zk-btn zk-btn-secondary zk-btn-sm mt-4">
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}

export function PermissionDeniedCard({ homeHref = '/' }: { homeHref?: string }) {
  return (
    <div className="zk-card flex flex-col items-center justify-center text-center py-12 px-6 max-w-md mx-auto my-8">
      <div
        className="flex items-center justify-center mb-3"
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: 'var(--warning-bg)',
          color: 'var(--warning)',
        }}
      >
        <ShieldAlert size={24} />
      </div>
      <h2 className="m-0 text-lg font-bold" style={{ color: 'var(--ink-900)' }}>
        Permission Required
      </h2>
      <p className="mt-1.5 mb-0 text-[13.5px]" style={{ color: 'var(--ink-500)' }}>
        Your current role does not include access to this section.
      </p>
      <a href={homeHref} className="zk-btn zk-btn-primary zk-btn-sm mt-5 no-underline">
        Return to Overview
      </a>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="zk-card" style={{ minHeight: 132 }}>
            <div className="flex justify-between items-center mb-4">
              <div className="zk-skeleton h-3.5 w-24" />
              <div className="zk-skeleton h-8 w-8 rounded-[10px]" />
            </div>
            <div className="zk-skeleton h-8 w-32 mb-2" />
            <div className="zk-skeleton h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 zk-card h-[340px]">
          <div className="zk-skeleton h-5 w-44 mb-4" />
          <div className="zk-skeleton h-[260px] w-full" />
        </div>
        <div className="xl:col-span-4 zk-card h-[340px]">
          <div className="zk-skeleton h-5 w-36 mb-4" />
          <div className="zk-skeleton h-[260px] w-full rounded-full mx-auto max-w-[240px]" />
        </div>
      </div>
    </div>
  );
}
