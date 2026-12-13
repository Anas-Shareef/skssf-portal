import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, User, CircleDollarSign, Compass, X } from 'lucide-react';
import { formatINR } from '../../lib/format';

export interface CommandItem {
  id: string;
  group: 'Pages' | 'Members' | 'Loans';
  title: string;
  subtitle?: string;
  path: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  navItems: { lbl: string; path: string; sec?: string }[];
  members: any[];
  loans: any[];
  prefix: string;
  onNavigate: (to: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  navItems,
  members,
  loans,
  prefix,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const pages: CommandItem[] = navItems
      .filter((n) => !q || n.lbl.toLowerCase().includes(q) || (n.sec || '').toLowerCase().includes(q))
      .map((n) => ({
        id: `page-${n.path}`,
        group: 'Pages',
        title: n.lbl,
        subtitle: n.sec || 'Navigation',
        path: `${prefix}${n.path}`,
      }));

    const memberHits: CommandItem[] = members
      .filter((m) => {
        if (!q) return false;
        return (
          (m.name || '').toLowerCase().includes(q) ||
          (m.email || '').toLowerCase().includes(q) ||
          (m.memberNo || m.code || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 5)
      .map((m) => ({
        id: `member-${m.id}`,
        group: 'Members',
        title: m.name || 'Member',
        subtitle: `${m.memberNo || m.code || ''} · ${m.email || m.phone || ''}`,
        path: `${prefix}/members`,
      }));

    const loanHits: CommandItem[] = loans
      .filter((l) => {
        if (!q) return false;
        return (
          (l.name || '').toLowerCase().includes(q) ||
          (l.id || '').toLowerCase().includes(q) ||
          (l.purpose || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 5)
      .map((l) => ({
        id: `loan-${l.id}`,
        group: 'Loans',
        title: `${l.name || 'Loan'} · ${formatINR(l.amt || 0)}`,
        subtitle: `${l.id || ''} · ${l.status || 'pending'}`,
        path: `${prefix}/loans`,
      }));

    return [...pages, ...memberHits, ...loanHits].slice(0, 12);
  }, [query, navItems, members, loans, prefix]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(Math.max(0, items.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        onNavigate(items[activeIdx].path);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, activeIdx, onNavigate, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-start justify-center pt-[12vh] px-4"
      style={{ background: 'var(--overlay)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global command search"
    >
      <div
        className="w-full max-w-[540px] rounded-[20px] overflow-hidden"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-frame)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 px-4 h-13"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <Search size={18} style={{ color: 'var(--ink-400)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Search pages, members, or loans..."
            className="flex-1 bg-transparent border-0 outline-none text-[14px]"
            style={{ color: 'var(--ink-900)' }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg border-0 bg-transparent cursor-pointer"
            style={{ color: 'var(--ink-400)' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2 zk-scroll">
          {items.length === 0 ? (
            <div className="py-10 text-center text-[13px]" style={{ color: 'var(--ink-500)' }}>
              No matching pages, members, or loans found.
            </div>
          ) : (
            items.map((item, idx) => {
              const selected = idx === activeIdx;
              const Icon =
                item.group === 'Members'
                  ? User
                  : item.group === 'Loans'
                  ? CircleDollarSign
                  : Compass;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onNavigate(item.path);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] border-0 text-left cursor-pointer transition-colors"
                  style={{
                    background: selected ? 'var(--brand-100)' : 'transparent',
                    color: selected ? 'var(--brand-900)' : 'var(--ink-700)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0"
                      style={{
                        background: selected ? 'var(--surface)' : 'var(--surface-muted)',
                        color: 'var(--brand-700)',
                      }}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[11.5px] truncate" style={{ color: 'var(--ink-500)' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <ArrowRight size={14} style={{ color: 'var(--ink-400)' }} />
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-4 py-2 text-[11px] flex items-center justify-between"
          style={{
            borderTop: '1px solid var(--divider)',
            background: 'var(--surface-muted)',
            color: 'var(--ink-500)',
          }}
        >
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
