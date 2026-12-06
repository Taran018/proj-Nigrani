import React, { useMemo, useState } from 'react';
import { DashboardResponseV2 } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';

interface RiskIndicator {
  id: string;
  title: string;
  severity: 'Medium' | 'Low';
  summary: string;
  formula: string;
  supportingFigures: string;
}

export function computeMplads17RiskIndicators(data: DashboardResponseV2): RiskIndicator[] {
  const indicators: RiskIndicator[] = [];
  const recTotal = data.financial_summary.recommended_total_inr ?? 0;
  const counts = data.work_counts_by_status;

  // A. Implementing Agency Concentration (Recommended stage)
  const sortedAgencies = [...data.implementing_agencies].sort(
    (a, b) => (b.recommended_amount_inr ?? 0) - (a.recommended_amount_inr ?? 0),
  );
  const top2Amt = sortedAgencies.slice(0, 2).reduce((s, a) => s + (a.recommended_amount_inr ?? 0), 0);
  const top5Amt = sortedAgencies.slice(0, 5).reduce((s, a) => s + (a.recommended_amount_inr ?? 0), 0);
  const top2Pct = recTotal > 0 ? (top2Amt / recTotal) * 100 : 0;
  const top5Pct = recTotal > 0 ? (top5Amt / recTotal) * 100 : 0;

  indicators.push({
    id: 'agency-concentration',
    title: `Implementing Agency Concentration (${top2Pct.toFixed(1)}% in Top 2)`,
    severity: top2Pct >= 60 ? 'Medium' : 'Low',
    summary:
      'Measures how concentrated recommended-stage work amounts are across Implementing District Authorities (IDA_NAME). High concentration often reflects district-level administrative routing rather than vendor monopoly.',
    formula: '(Sum of Top N agencies recommended_amount_inr) / (Total recommended_total_inr) × 100',
    supportingFigures: `Top 2: ${formatCurrency(top2Amt)} (${top2Pct.toFixed(1)}%) · Top 5: ${formatCurrency(top5Amt)} (${top5Pct.toFixed(1)}%) of ${formatCurrency(recTotal)}`,
  });

  // B. Zero Completed Works Observation
  if (counts.completed === 0) {
    indicators.push({
      id: 'zero-completed',
      title: 'Zero Completed Works Recorded in Partial Window',
      severity: 'Medium',
      summary:
        'No works in this constituency are marked completed within the available e-SAKSHI reporting window (21 Jun 2023 – 16 Mar 2024). This is a work-progress observation, not an irregularity.',
      formula: 'work_counts_by_status.completed == 0',
      supportingFigures: `Recommended: ${counts.recommended} · Sanctioned: ${counts.sanctioned} · Completed: 0`,
    });
  }

  // C. Recommended-to-Completed Gap
  const gapCount = Math.max(0, counts.recommended - counts.completed);
  const compRatio = counts.recommended > 0 ? (counts.completed / counts.recommended) * 100 : 0;
  indicators.push({
    id: 'rec-comp-gap',
    title: `Recommended-to-Completed Work Gap (${gapCount} works)`,
    severity: compRatio < 25 && counts.recommended > 0 ? 'Medium' : 'Low',
    summary:
      'Difference between recommended work count and completed work count in the available reporting window. Newly recommended works naturally require multi-month execution.',
    formula: 'work_counts_by_status.recommended - work_counts_by_status.completed',
    supportingFigures: `Numerator: ${counts.completed} completed / Denominator: ${counts.recommended} recommended (${compRatio.toFixed(1)}%)`,
  });

  // D. Data Completeness & Provenance
  indicators.push({
    id: 'data-completeness',
    title: 'Missing Released Amount & Partial Term Coverage',
    severity: 'Low',
    summary:
      'The source dataset (works_ls17.csv) does not include GoI/district released_amount_inr, and covers only recommendations from 21 June 2023 to 16 March 2024.',
    formula: 'released_total_inr IS NULL across all imported records',
    supportingFigures: `Provenance: ${data.verification_status} · Released: Not available in source data`,
  });

  return indicators;
}

export const Mplads17RiskReport: React.FC<{ data: DashboardResponseV2 }> = ({ data }) => {
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Medium' | 'Low'>('All');
  const [expandedId, setExpandedId] = useState<string | null>('agency-concentration');

  const indicators = useMemo(() => computeMplads17RiskIndicators(data), [data]);
  const filtered = useMemo(
    () => (severityFilter === 'All' ? indicators : indicators.filter((i) => i.severity === severityFilter)),
    [indicators, severityFilter],
  );

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background-secondary)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
            Analytical Risk Indicators ({filtered.length})
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            Deterministic statistical indicators computed from 17th LS records — not official audit findings or AI allegations.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 bg-[var(--card)] border border-[var(--border)] rounded p-0.5 self-start sm:self-auto">
          {(['All', 'Medium', 'Low'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                severityFilter === sev
                  ? 'bg-[#355C48] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--border)]">
        {filtered.map((ind) => {
          const isOpen = expandedId === ind.id;
          return (
            <div key={ind.id} className="p-4">
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : ind.id)}
                className="w-full flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      ind.severity === 'Medium'
                        ? 'bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]'
                        : 'bg-[var(--background-secondary)] text-[var(--text-secondary)] border border-[var(--border)]'
                    }`}
                  >
                    {ind.severity}
                  </span>
                  <span className="text-sm font-medium text-[var(--text-primary)]">{ind.title}</span>
                </div>
                <span className="text-xs text-[var(--accent)]">{isOpen ? 'Hide' : 'Details'}</span>
              </button>
              {isOpen && (
                <div className="mt-3 pl-2 border-l-2 border-[#355C48]/40 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p>{ind.summary}</p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    Formula: {ind.formula}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-primary)]">
                    Figures: {ind.supportingFigures}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
