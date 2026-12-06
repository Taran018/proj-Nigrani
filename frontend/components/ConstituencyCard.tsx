import React from 'react';
import Link from 'next/link';
import { Constituency } from '@/lib/types';
import clsx from 'clsx';

// Status icons
const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ClockIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
  </svg>
);

const AlertIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const ArrowIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
);

interface ConstituencyCardProps {
  constituency: Constituency;
}

const statusConfig = {
  Current: {
    border: 'border-l-2 border-l-[var(--success)]',
    badge: 'bg-[var(--success-bg)] text-[var(--success-text)] border border-[var(--success-border)]',
    dot: 'bg-[var(--success)]',
    Icon: CheckIcon,
    label: 'Up to date',
  },
  Outdated: {
    border: 'border-l-2 border-l-[var(--warning)]',
    badge: 'bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]',
    dot: 'bg-[var(--warning)]',
    Icon: ClockIcon,
    label: 'Needs update',
  },
  Missing: {
    border: 'border-l-2 border-l-[var(--danger)]',
    badge: 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]',
    dot: 'bg-[var(--danger)]',
    Icon: AlertIcon,
    label: 'Action required',
  },
};

const ConstituencyCard: React.FC<ConstituencyCardProps> = ({ constituency }) => {
  const { mp_name, constituency_name, state, transparency_status, mp_email, last_report_date } = constituency;

  const isActionable = transparency_status === 'Missing' || transparency_status === 'Outdated';
  const formattedConstituency = constituency_name.toLowerCase().replace(/\s+/g, '-');
  const statusInfo = statusConfig[transparency_status] || statusConfig.Current;
  const StatusIcon = statusInfo.Icon;

  const href = isActionable
    ? `/action/${formattedConstituency}?mp=${encodeURIComponent(mp_name)}&email=${encodeURIComponent(mp_email || '')}&status=${encodeURIComponent(transparency_status)}&lastDate=${encodeURIComponent(last_report_date || '')}`
    : `/dashboard/${formattedConstituency}`;

  return (
    <Link href={href} className="block group">
      <div
        className={clsx(
          'h-full bg-[var(--card)] border border-[var(--border)] rounded-md',
          'transition-all duration-150 hover:border-[var(--border-strong)] hover:shadow-sm',
          'flex flex-col',
          statusInfo.border,
        )}
      >
        <div className="p-4 flex flex-col flex-1">
          {/* Header row: MP Name + small arrow */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3
              className="text-xs font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent)] transition-colors"
              title={mp_name}
            >
              {mp_name}
            </h3>
            <ArrowIcon className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0 mt-0.5 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all duration-150" />
          </div>

          {/* Constituency */}
          <p className="text-xs font-medium text-[var(--text-secondary)] mb-0.5">{constituency_name}</p>

          {/* State */}
          <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-3">
            {state}
          </p>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Status badge footer */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border)]">
            <span className={clsx('inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium', statusInfo.badge)}>
              <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', statusInfo.dot)} />
              {statusInfo.label}
            </span>

            {last_report_date && transparency_status === 'Outdated' && (
              <span className="text-[10px] font-mono text-[var(--text-muted)] whitespace-nowrap">
                {new Date(last_report_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ConstituencyCard;