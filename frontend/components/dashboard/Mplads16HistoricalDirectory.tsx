import React, { useMemo } from 'react';
import Link from 'next/link';
import { Historical16ConstituencySummary } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';

interface Props {
  data: Historical16ConstituencySummary[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  onRetry?: () => void;
}

export const Mplads16HistoricalDirectory: React.FC<Props> = ({ data, loading, error, searchTerm, onRetry }) => {
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (c) =>
        c.constituency_name.toLowerCase().includes(q) ||
        c.mp_names.some((m) => m.toLowerCase().includes(q)),
    );
  }, [data, searchTerm]);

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
          <button type="button" onClick={onRetry} className="px-3 py-1.5 text-xs font-medium rounded bg-[#355C48] text-white">
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-xs text-[var(--text-secondary)]">
          16th Lok Sabha (2014–2019) MP-wise GoI Release &amp; Pending Balance Summary (as on 21/08/2022). Separate from Demo and 17th LS records.
        </p>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)] whitespace-nowrap">
          historical_import_mospi_summary
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-8 text-center text-sm text-[var(--text-muted)]">
          {data.length === 0
            ? 'No 16th Lok Sabha historical summaries imported in database yet (awaiting import approval).'
            : 'No constituencies match your search.'}
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Constituency</th>
                  <th className="py-3 px-4">16th LS MP(s)</th>
                  <th className="py-3 px-4 text-right">Entitlement (INR)</th>
                  <th className="py-3 px-4 text-right">GoI Released (INR)</th>
                  <th className="py-3 px-4 text-right">Pending Release (INR)</th>
                  <th className="py-3 px-4 text-right">Unspent Balance (INR)</th>
                  <th className="py-3 px-4 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {filtered.map((c) => (
                  <tr key={c.url_slug} className="hover:bg-[var(--background-secondary)]/50">
                    <td className="py-3 px-4 font-serif font-semibold text-[var(--text-primary)]">{c.constituency_name}</td>
                    <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">{c.mp_names.join(', ')}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs">{c.total_entitlement_inr !== null ? formatCurrency(c.total_entitlement_inr) : '—'}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs">{c.total_goi_release_inr !== null ? formatCurrency(c.total_goi_release_inr) : '—'}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#B6534B]">{c.release_pending_inr !== null ? formatCurrency(c.release_pending_inr) : '—'}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#355C48]">{c.unspent_balance_inr !== null ? formatCurrency(c.unspent_balance_inr) : '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/dashboard/${c.url_slug}?term=16h`} className="text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap">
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
