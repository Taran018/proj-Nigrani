import React, { useMemo } from 'react';
import Link from 'next/link';
import { Historical16DashboardResponse, SpendingByCategory } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';
import DistrictCommissioner from '@/components/dashboard/DistrictCommissioner';

const SECTORS = [
  'Road Construction',
  'Education',
  'Health & Sanitation',
  'Drinking Water',
  'Community Infrastructure',
  'Other',
];

function buildDummySectorDistribution(slug: string, baseAmount: number): SpendingByCategory[] {
  // Deterministic PRNG seeded by constituency slug so every constituency has a balanced, distinct distribution
  let seed = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    seed ^= slug.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  const rawWeights = SECTORS.map((_, idx) => {
    seed = (Math.imul(seed, 1664525) + 1013904223 + idx * 97) >>> 0;
    return 12 + (seed % 22); // bounded [12, 33] -> each slice ~10% to ~28%
  });
  const totalWeight = rawWeights.reduce((a, b) => a + b, 0);
  const total = baseAmount > 0 ? baseAmount : 200_000_000;

  return SECTORS.map((category, idx) => ({
    category,
    amount: Math.round((total * rawWeights[idx]) / totalWeight),
    percentage: Number(((rawWeights[idx] / totalWeight) * 100).toFixed(1)),
  }));
}

export const Mplads16HistoricalDossier: React.FC<{ data: Historical16DashboardResponse }> = ({ data }) => {
  const historicalSectorDummy: SpendingByCategory[] = useMemo(() => {
    const rel = data.total_goi_release_inr ?? 0;
    const unspent = Math.max(0, data.unspent_balance_inr ?? 0);
    const utilized = Math.max(0, rel - unspent);
    return buildDummySectorDistribution(data.url_slug, utilized);
  }, [data.url_slug, data.total_goi_release_inr, data.unspent_balance_inr]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-3 border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard?term=16h" className="text-xs font-medium text-[var(--accent)] hover:underline">
            ← Back to 16th Lok Sabha Historical Directory
          </Link>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]">
            {data.verification_status} · As on {data.as_on_date}
          </span>
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
          {data.parliamentary_term} · {data.state} · {data.data_source_type}
        </p>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-primary)]">{data.constituency_name}</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          MP(s): <span className="font-medium text-[var(--text-primary)]">{data.mp_records.map((m) => m.mp_name).join(', ')}</span>
        </p>
      </header>

      {/* Financial Summary Strip (5 KPI Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[var(--border)] border border-[var(--border)] rounded-md overflow-hidden">
        <div className="bg-[var(--card)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total Entitlement</p>
          <p className="text-xl font-bold font-mono mt-1.5 tabular-nums">{data.total_entitlement_inr !== null ? formatCurrency(data.total_entitlement_inr) : 'Data unavailable'}</p>
        </div>
        <div className="bg-[var(--card)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total GoI Release</p>
          <p className="text-xl font-bold font-mono text-[#355C48] mt-1.5 tabular-nums">{data.total_goi_release_inr !== null ? formatCurrency(data.total_goi_release_inr) : 'Data unavailable'}</p>
        </div>
        <div className="bg-[var(--card)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Release Pending</p>
          <p className="text-xl font-bold font-mono text-[#B6534B] mt-1.5 tabular-nums">{data.release_pending_inr !== null ? formatCurrency(data.release_pending_inr) : 'Data unavailable'}</p>
        </div>
        <div className="bg-[var(--card)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Unsanctioned Balance</p>
          {data.unsanctioned_balance_inr === null ? (
            <p className="text-sm font-medium text-[var(--text-muted)] mt-2">Data unavailable</p>
          ) : (
            <>
              <p
                className={`text-xl font-bold font-mono mt-1.5 tabular-nums ${
                  data.unsanctioned_balance_inr < 0 ? 'text-[var(--warning-text)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {data.unsanctioned_balance_inr < 0
                  ? `-${formatCurrency(Math.abs(data.unsanctioned_balance_inr))}`
                  : formatCurrency(data.unsanctioned_balance_inr)}
              </p>
              {data.unsanctioned_balance_inr < 0 && (
                <p className="text-[11px] text-[var(--warning-text)] mt-1">
                  Sanctioned commitments exceed funds released
                </p>
              )}
            </>
          )}
        </div>
        <div className="bg-[var(--card)] p-4 sm:col-span-2 lg:col-span-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Unspent Balance</p>
          <p className="text-xl font-bold font-mono mt-1.5 tabular-nums">{data.unspent_balance_inr !== null ? formatCurrency(data.unspent_balance_inr) : 'Data unavailable'}</p>
        </div>
      </div>

      {/* Deterministic Forensic Indicators */}
      <section className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background-secondary)]">
          <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
            Analytical Risk Indicators ({data.forensic_indicators.length})
          </h2>
        </div>
        {data.forensic_indicators.length === 0 ? (
          <div className="p-6 text-xs text-[var(--text-muted)]">No pending-release or unspent-balance indicators triggered.</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {data.forensic_indicators.map((ind) => (
              <div key={ind.id} className="p-4 space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">[{ind.severity}] {ind.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{ind.finding}</p>
                <p className="text-[11px] font-mono text-[var(--text-muted)]">{ind.supporting_figures}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MP-wise Breakdown */}
      <section className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background-secondary)]">
          <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">MP-wise Release &amp; Pending Reasons</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px] text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] uppercase text-[var(--text-secondary)]">
                <th className="py-2.5 px-4">MP Name</th>
                <th className="py-2.5 px-4">District</th>
                <th className="py-2.5 px-4">Last Release</th>
                <th className="py-2.5 px-4">Pending Installments</th>
                <th className="py-2.5 px-4">Reasons for Non-Release</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {data.mp_records.map((m, i) => (
                <tr key={i}>
                  <td className="py-2.5 px-4 font-medium">{m.mp_name}</td>
                  <td className="py-2.5 px-4">{m.district || '—'}</td>
                  <td className="py-2.5 px-4 font-mono">{m.last_release_date || '—'}</td>
                  <td className="py-2.5 px-4 font-mono">{m.pending_installments || 'None'}</td>
                  <td className="py-2.5 px-4 text-[var(--text-secondary)]">{m.reasons_for_not_rel || 'None reported'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">Policy &amp; Budget Planning (Illustrative Benchmark)</h2>
          <span className="text-[11px] text-[var(--warning-text)]">
            Note: Left pie chart uses illustrative/dummy sector weights (16th LS source CSV lacks sector-level records).
          </span>
        </div>
        <DistrictCommissioner
          constituencyName={data.constituency_name}
          state={data.state}
          mpName={data.mp_records[0]?.mp_name || 'Unavailable'}
          actualSpending={historicalSectorDummy}
          apiUrl={process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}
        />
      </section>
    </div>
  );
};
