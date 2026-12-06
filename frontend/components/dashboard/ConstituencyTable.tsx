import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import { Constituency } from '@/lib/types';

interface ConstituencyTableProps {
  constituencies: Constituency[];
}

export type SortKey = 'constituency_name' | 'mp_name' | 'state' | 'transparency_status';
export type SortDirection = 'asc' | 'desc';

const ArrowIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ClockIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 1.5" />
  </svg>
);

const AlertIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const SortIndicator: React.FC<{ active: boolean; direction: SortDirection | null }> = ({
  active,
  direction,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="none"
    className={clsx(
      'w-3 h-3 flex-shrink-0 transition-colors',
      active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] opacity-60 group-hover/th:opacity-100',
    )}
    aria-hidden="true"
  >
    <path
      d="M8 3.25L11 6.5H5L8 3.25Z"
      fill={active && direction === 'asc' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
    <path
      d="M8 12.75L5 9.5H11L8 12.75Z"
      fill={active && direction === 'desc' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  </svg>
);

const statusConfig = {
  Current: {
    badge: 'bg-[var(--success-bg)] text-[var(--success-text)] border border-[var(--success-border)]',
    Icon: CheckIcon,
    label: 'Up to date',
    rank: 0,
  },
  Outdated: {
    badge: 'bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]',
    Icon: ClockIcon,
    label: 'Needs update',
    rank: 1,
  },
  Missing: {
    badge: 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]',
    Icon: AlertIcon,
    label: 'Action required',
    rank: 2,
  },
};

export const getConstituencyHref = (constituency: Constituency): string => {
  const { mp_name, constituency_name, transparency_status, mp_email, last_report_date } = constituency;
  const isActionable = transparency_status === 'Missing' || transparency_status === 'Outdated';
  const formattedConstituency = constituency_name.toLowerCase().replace(/\s+/g, '-');

  return isActionable
    ? `/action/${formattedConstituency}?mp=${encodeURIComponent(mp_name)}&email=${encodeURIComponent(
        mp_email || '',
      )}&status=${encodeURIComponent(transparency_status)}&lastDate=${encodeURIComponent(last_report_date || '')}`
    : `/dashboard/${formattedConstituency}`;
};

export const ConstituencyTable: React.FC<ConstituencyTableProps> = ({ constituencies }) => {
  const router = useRouter();
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortKey(null);
      setSortDir('asc');
    }
  };

  const sortedConstituencies = useMemo(() => {
    if (!sortKey) return constituencies;

    return [...constituencies].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'transparency_status') {
        const rankA = statusConfig[a.transparency_status]?.rank ?? 99;
        const rankB = statusConfig[b.transparency_status]?.rank ?? 99;
        comparison = rankA - rankB;
      } else {
        comparison = a[sortKey].localeCompare(b[sortKey], 'en-IN', { sensitivity: 'base' });
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });
  }, [constituencies, sortKey, sortDir]);

  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>, href: string) => {
    if ((e.target as HTMLElement).closest('a')) return;
    router.push(href);
  };

  const renderSortableHeader = (label: string, key: SortKey, widthClass: string) => {
    const isActive = sortKey === key;
    const ariaSort = isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';

    return (
      <th scope="col" aria-sort={ariaSort} className={clsx('py-3 px-5', widthClass)}>
        <button
          type="button"
          onClick={() => handleSort(key)}
          className="group/th inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm"
        >
          <span>{label}</span>
          <SortIndicator active={isActive} direction={isActive ? sortDir : null} />
        </button>
      </th>
    );
  };

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
      {/* Desktop & Tablet Table View (>= md / 768px) */}
      <div className="hidden md:block overflow-x-auto overscroll-x-contain">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)]">
              {renderSortableHeader('Constituency', 'constituency_name', 'w-[25%]')}
              {renderSortableHeader('Member of Parliament', 'mp_name', 'w-[26%]')}
              {renderSortableHeader('State', 'state', 'w-[14%]')}
              {renderSortableHeader('Report Status', 'transparency_status', 'w-[21%]')}
              <th
                scope="col"
                className="w-[14%] py-3 px-5 text-right text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)]">
            {sortedConstituencies.map((constituency) => {
              const { id, mp_name, constituency_name, state, transparency_status, last_report_date } =
                constituency;
              const statusInfo = statusConfig[transparency_status] || statusConfig.Current;
              const StatusIcon = statusInfo.Icon;
              const isActionable =
                transparency_status === 'Missing' || transparency_status === 'Outdated';
              const href = getConstituencyHref(constituency);

              return (
                <tr
                  key={id}
                  onClick={(e) => handleRowClick(e, href)}
                  className="group cursor-pointer hover:bg-[var(--background-secondary)]/55 transition-colors duration-150"
                >
                  {/* 1. Constituency */}
                  <td className="py-3.5 px-5 align-middle">
                    <Link
                      href={href}
                      className="font-serif text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {constituency_name}
                    </Link>
                  </td>

                  {/* 2. Member of Parliament */}
                  <td className="py-3.5 px-5 align-middle">
                    <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                      {mp_name}
                    </span>
                  </td>

                  {/* 3. State */}
                  <td className="py-3.5 px-5 align-middle">
                    <span className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      {state}
                    </span>
                  </td>

                  {/* 4. Report Status */}
                  <td className="py-3.5 px-5 align-middle">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={clsx(
                          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap',
                          statusInfo.badge,
                        )}
                      >
                        <StatusIcon className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                        <span>{statusInfo.label}</span>
                      </span>

                      {last_report_date && transparency_status === 'Outdated' && (
                        <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap">
                          {new Date(last_report_date).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* 5. Action */}
                  <td className="py-3.5 px-5 align-middle text-right">
                    <Link
                      href={href}
                      aria-label={`${isActionable ? 'Open action workspace' : 'View dossier'} for ${constituency_name}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] group-hover:text-[var(--accent-dark)] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:underline"
                    >
                      <span>{isActionable ? 'Action Hub' : 'View Dossier'}</span>
                      <ArrowIcon className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Record List (< md / 360px–390px) — preserves all fields without squeezing 5 columns */}
      <div className="md:hidden divide-y divide-[var(--border)]">
        {sortedConstituencies.map((constituency) => {
          const { id, mp_name, constituency_name, state, transparency_status, last_report_date } =
            constituency;
          const statusInfo = statusConfig[transparency_status] || statusConfig.Current;
          const StatusIcon = statusInfo.Icon;
          const isActionable =
            transparency_status === 'Missing' || transparency_status === 'Outdated';
          const href = getConstituencyHref(constituency);

          return (
            <Link
              key={id}
              href={href}
              className="block p-4 active:bg-[var(--background-secondary)]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <span className="font-serif text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
                  {constituency_name}
                </span>
                <span
                  className={clsx(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium whitespace-nowrap flex-shrink-0',
                    statusInfo.badge,
                  )}
                >
                  <StatusIcon className="w-2.5 h-2.5 flex-shrink-0" aria-hidden="true" />
                  <span>{statusInfo.label}</span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="truncate">
                  {mp_name} <span className="text-[var(--text-muted)]">· {state}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] flex-shrink-0">
                  <span>{isActionable ? 'Action Hub' : 'Dossier'}</span>
                  <ArrowIcon className="w-3 h-3" aria-hidden="true" />
                </span>
              </div>

              {last_report_date && transparency_status === 'Outdated' && (
                <p className="mt-1 text-[10px] font-mono text-[var(--text-muted)]">
                  Last updated:{' '}
                  {new Date(last_report_date).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                  })}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default ConstituencyTable;
