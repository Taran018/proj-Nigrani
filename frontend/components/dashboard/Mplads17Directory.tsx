import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ConstituencySummaryV2 } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';

interface Mplads17DirectoryProps {
  data: ConstituencySummaryV2[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  onRetry?: () => void;
}

export const Mplads17Directory: React.FC<Mplads17DirectoryProps> = ({
  data,
  loading,
  error,
  searchTerm,
  onRetry,
}) => {
  const [sortBy, setSortBy] = useState<'name' | 'recommended' | 'actual'>('name');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = data;
    if (q) {
      list = data.filter(
        (c) =>
          c.constituency_name.toLowerCase().includes(q) ||
          (c.mp_name || '').toLowerCase().includes(q) ||
          c.state.toLowerCase().includes(q),
      );
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'recommended') {
        return (b.financial_summary.recommended_total_inr ?? 0) - (a.financial_summary.recommended_total_inr ?? 0);
      }
      if (sortBy === 'actual') {
        return (
          (b.financial_summary.actual_completed_expenditure_inr ?? 0) -
          (a.financial_summary.actual_completed_expenditure_inr ?? 0)
        );
      }
      return a.constituency_name.localeCompare(b.constituency_name);
    });
  }, [data, searchTerm, sortBy]);

  if (loading) {
    return (
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-6 space-y-3 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 bg-[var(--background-secondary)] rounded" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[var(--card)] border border-[var(--danger-border)] rounded-md p-6 text-center space-y-3">
        <p className="text-sm font-medium text-[var(--danger-text)]">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-3 py-1.5 text-xs font-medium rounded bg-[#355C48] text-white hover:opacity-90"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const notice = data[0]?.data_coverage_notice;

  return (
    <div className="space-y-4">
      {notice && (
        <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{notice}</p>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)] whitespace-nowrap self-start sm:self-center">
            Third-party unverified portal scrape
          </span>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>Showing {filtered.length} of {data.length} Karnataka constituencies (17th Lok Sabha)</span>
        <div className="flex items-center gap-2">
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'recommended' | 'actual')}
            className="bg-[var(--card)] border border-[var(--border)] rounded px-2 py-1 text-xs text-[var(--text-primary)]"
          >
            <option value="name">Constituency (A–Z)</option>
            <option value="recommended">Recommended (High–Low)</option>
            <option value="actual">Actual Completed (High–Low)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-8 text-center text-sm text-[var(--text-muted)]">
          No 17th Lok Sabha constituencies match your search.
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Constituency</th>
                  <th className="py-3 px-4">17th LS MP</th>
                  <th className="py-3 px-4 text-right">Works (Rec / Sanc / Comp)</th>
                  <th className="py-3 px-4 text-right">Recommended (INR)</th>
                  <th className="py-3 px-4 text-right">Sanctioned (INR)</th>
                  <th className="py-3 px-4 text-right">Actual Completed (INR)</th>
                  <th className="py-3 px-4 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {filtered.map((c) => (
                  <tr key={c.url_slug} className="hover:bg-[var(--background-secondary)]/50 transition-colors">
                    <td className="py-3 px-4 font-serif font-semibold text-[var(--text-primary)]">
                      {c.constituency_name}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                      {c.mp_name || 'Unavailable'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      {c.work_counts.recommended} / {c.work_counts.sanctioned} / {c.work_counts.completed}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[var(--text-primary)] tabular-nums">
                      {c.financial_summary.recommended_total_inr !== null
                        ? formatCurrency(c.financial_summary.recommended_total_inr)
                        : 'Unavailable'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[var(--text-primary)] tabular-nums">
                      {c.financial_summary.sanctioned_total_inr !== null
                        ? formatCurrency(c.financial_summary.sanctioned_total_inr)
                        : 'Unavailable'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#355C48] tabular-nums">
                      {c.financial_summary.actual_completed_expenditure_inr !== null
                        ? formatCurrency(c.financial_summary.actual_completed_expenditure_inr)
                        : 'Unavailable'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/dashboard/${c.url_slug}?term=17`}
                        className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap"
                      >
                        View Dossier →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
