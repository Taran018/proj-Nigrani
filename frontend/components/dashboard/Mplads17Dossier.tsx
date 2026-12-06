import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { DashboardResponseV2 } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';
import PieChart from '@/components/dashboard/PieChart';
import BarChart from '@/components/dashboard/BarChart';
import DossierNav, { type DossierNavItem } from '@/components/dashboard/DossierNav';
import DistrictCommissioner from '@/components/dashboard/DistrictCommissioner';
import { Mplads17RiskReport, computeMplads17RiskIndicators } from '@/components/dashboard/Mplads17RiskReport';

interface Mplads17DossierProps {
  data: DashboardResponseV2;
}

const SECTOR_RULES: Array<{ sector: string; keywords: RegExp }> = [
  { sector: 'Roads & Connectivity', keywords: /\b(road|cc road|culvert|bridge|footpath|drain|pathway|street|asphalt)\b/i },
  { sector: 'Drinking Water & Sanitation', keywords: /\b(water|borewell|tank|ro plant|pipe|sanitation|toilet|drainage)\b/i },
  { sector: 'Education & Schools', keywords: /\b(school|classroom|college|anganwadi|library|lab|desk|smart class)\b/i },
  { sector: 'Health & Clinics', keywords: /\b(hospital|health|clinic|ambulance|medical|phc|ward)\b/i },
  { sector: 'Community & Public Assets', keywords: /\b(community hall|bhavan|samudaya|bus shelter|solar|light|temple|park)\b/i },
];

function classifyWorkSector(desc: string): string {
  for (const rule of SECTOR_RULES) {
    if (rule.keywords.test(desc)) return rule.sector;
  }
  return 'Unclassified / Other';
}

const NAV_ITEMS: DossierNavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview' },
  { id: 'sectors', label: 'Derived Sectors', shortLabel: 'Sectors' },
  { id: 'agencies', label: 'Implementing Agencies', shortLabel: 'Agencies' },
  { id: 'risk-report', label: 'Analytical Indicators', shortLabel: 'Indicators' },
  { id: 'policy-planning', label: 'Policy Benchmark', shortLabel: 'Benchmark' },
  { id: 'work-register', label: 'Work Register', shortLabel: 'Works' },
  { id: 'provenance', label: 'Provenance', shortLabel: 'Source' },
];

export const Mplads17Dossier: React.FC<Mplads17DossierProps> = ({ data }) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'recommended' | 'sanctioned' | 'completed'>('all');
  const [agencyFilter, setAgencyFilter] = useState<string>('all');
  const [workSearch, setWorkSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'amount_desc'>('date_desc');

  const fin = data.financial_summary;
  const counts = data.work_counts_by_status;
  const indicatorCount = useMemo(() => computeMplads17RiskIndicators(data).length, [data]);

  // Derived sector allocation using ONLY recommended-stage works (no cross-stage double counting)
  const sectorData = useMemo(() => {
    const recWorks = data.works.filter((w) => w.work_status === 'recommended');
    const totalRec = recWorks.reduce((s, w) => s + (w.recommended_amount_inr ?? 0), 0);
    const map = new Map<string, { amount: number; count: number }>();
    for (const w of recWorks) {
      const sec = classifyWorkSector(w.work_description);
      const cur = map.get(sec) || { amount: 0, count: 0 };
      cur.amount += w.recommended_amount_inr ?? 0;
      cur.count += 1;
      map.set(sec, cur);
    }
    return Array.from(map.entries())
      .map(([category, v]) => ({
        category: `${category} (${v.count})`,
        amount: v.amount,
        percentage: totalRec > 0 ? Number(((v.amount / totalRec) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [data.works]);

  // Agency chart data using recommended_amount_inr (single stage)
  const agencyChartData = useMemo(
    () =>
      [...data.implementing_agencies]
        .filter((a) => (a.recommended_amount_inr ?? 0) > 0)
        .sort((a, b) => (b.recommended_amount_inr ?? 0) - (a.recommended_amount_inr ?? 0))
        .slice(0, 10)
        .map((a) => ({ name: a.ida_name, amount: a.recommended_amount_inr ?? 0 })),
    [data.implementing_agencies],
  );

  const filteredWorks = useMemo(() => {
    const q = workSearch.trim().toLowerCase();
    const list = data.works.filter((w) => {
      if (statusFilter !== 'all' && w.work_status !== statusFilter) return false;
      if (agencyFilter !== 'all' && (w.ida_name || '') !== agencyFilter) return false;
      if (!q) return true;
      return (
        w.work_description.toLowerCase().includes(q) ||
        (w.ida_name || '').toLowerCase().includes(q) ||
        w.source_record_id.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'amount_desc') {
        const amtA = a.actual_amount_inr ?? a.recommended_amount_inr ?? 0;
        const amtB = b.actual_amount_inr ?? b.recommended_amount_inr ?? 0;
        return amtB - amtA;
      }
      return (b.recommendation_date || '').localeCompare(a.recommendation_date || '');
    });
  }, [data.works, statusFilter, agencyFilter, workSearch, sortBy]);

  const exportCsv = () => {
    const headers = ['Stage', 'Work Description', 'Implementing Agency', 'Recommendation Date', 'Recommended INR', 'Actual INR'];
    const rows = filteredWorks.map((w) => [
      w.work_status,
      `"${w.work_description.replace(/"/g, '""')}"`,
      `"${(w.ida_name || '').replace(/"/g, '""')}"`,
      w.recommendation_date || '',
      w.recommended_amount_inr ?? '',
      w.actual_amount_inr ?? '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.url_slug}_17ls_works.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Constituency Header */}
      <header id="overview" className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard?term=17" className="text-xs font-medium text-[var(--accent)] hover:underline">
            ← Back to 17th Lok Sabha Directory
          </Link>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-medium bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]">
            Third-party unverified portal scrape
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[var(--border)] pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-secondary)]">
              {data.parliamentary_term} · {data.state} · Partial Reporting Coverage
            </p>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-primary)] mt-1">
              {data.constituency_name}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              17th Lok Sabha MP:{' '}
              <span className="font-medium text-[var(--text-primary)]">{data.mp_name || 'Data unavailable'}</span>
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] font-mono">
            Reporting window: {data.reporting_period_start || '—'} to {data.reporting_period_end || '—'}
          </div>
        </div>

        <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md px-4 py-3 text-xs text-[var(--text-secondary)] leading-relaxed">
          {data.data_coverage_notice}
        </div>
      </header>

      <DossierNav items={NAV_ITEMS} />

      {/* 2. KPI Dashboard */}
      <section aria-label="Expenditure and performance metrics" className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border)] border border-[var(--border)] rounded-md overflow-hidden">
          <div className="bg-[var(--card)] p-4" title="Sum of recommended_amount_inr for work_status='recommended'">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Recommended Amount</p>
            <p className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1.5 tabular-nums">
              {fin.recommended_total_inr !== null ? formatCurrency(fin.recommended_total_inr) : 'Data unavailable'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{counts.recommended} recommended works</p>
          </div>
          <div className="bg-[var(--card)] p-4" title="Sum of recommended_amount_inr for work_status='sanctioned'">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Sanctioned Amount</p>
            <p className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1.5 tabular-nums">
              {fin.sanctioned_total_inr !== null ? formatCurrency(fin.sanctioned_total_inr) : 'Data unavailable'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{counts.sanctioned} sanctioned works</p>
          </div>
          <div className="bg-[var(--card)] p-4" title="released_amount_inr is NULL in works_ls17.csv">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Released Amount</p>
            <p className="text-sm font-medium text-[var(--text-muted)] mt-2">Not available in source data</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">released_amount_inr is NULL</p>
          </div>
          <div className="bg-[var(--card)] p-4" title="Sum of actual_amount_inr for work_status='completed'">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Actual Completed Expenditure</p>
            <p className="text-xl font-bold font-mono text-[#355C48] mt-1.5 tabular-nums">
              {fin.actual_completed_expenditure_inr !== null ? formatCurrency(fin.actual_completed_expenditure_inr) : 'Data unavailable'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{counts.completed} completed works</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3">
            <p className="text-[11px] text-[var(--text-muted)]">Recommended</p>
            <p className="text-lg font-bold font-mono">{counts.recommended}</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3">
            <p className="text-[11px] text-[var(--text-muted)]">Sanctioned</p>
            <p className="text-lg font-bold font-mono">{counts.sanctioned}</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3">
            <p className="text-[11px] text-[var(--text-muted)]">Completed</p>
            <p className="text-lg font-bold font-mono text-[#355C48]">{counts.completed}</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3">
            <p className="text-[11px] text-[var(--text-muted)]">Implementing Agencies</p>
            <p className="text-lg font-bold font-mono">{data.implementing_agencies.length}</p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3">
            <p className="text-[11px] text-[var(--text-muted)]">Analytical Indicators</p>
            <p className="text-lg font-bold font-mono">{indicatorCount}</p>
          </div>
        </div>
      </section>

      {/* 3. Sector Allocation & 4. Implementing Agency Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section id="sectors" className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 scroll-mt-20 space-y-2">
          <div>
            <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
              Sector Allocation (Recommended Stage, INR)
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Derived from work descriptions — not official source sector classifications.
            </p>
          </div>
          <PieChart data={sectorData} />
        </section>

        <section id="agencies" className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 scroll-mt-20 space-y-2">
          <div>
            <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
              Implementing Agency Allocation (Recommended Stage, INR)
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Based on IDA_NAME (district/executing authorities, not private contractors).
            </p>
          </div>
          <BarChart data={agencyChartData} totalExpenditure={fin.recommended_total_inr ?? undefined} />
        </section>
      </div>

      {/* 5. Analytical Risk Report */}
      <section id="risk-report" className="scroll-mt-20">
        <Mplads17RiskReport data={data} />
      </section>

      {/* 6. Policy & Budget Planning */}
      <section id="policy-planning" className="scroll-mt-20 space-y-2">
        <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
          Policy & Budget Planning (Illustrative Benchmark)
        </h2>
        <DistrictCommissioner
          constituencyName={data.constituency_name}
          state={data.state}
          mpName={data.mp_name || 'Unavailable'}
          actualSpending={sectorData}
          apiUrl={process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}
        />
      </section>

      {/* 7. Interactive Work Register */}
      <section id="work-register" className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden scroll-mt-20">
        <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background-secondary)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <h2 className="text-sm font-serif font-semibold text-[var(--text-primary)]">
            Interactive Work Register ({filteredWorks.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={workSearch}
              onChange={(e) => setWorkSearch(e.target.value)}
              placeholder="Search description, agency, ID..."
              className="px-2.5 py-1 text-xs bg-[var(--card)] border border-[var(--border)] rounded text-[var(--text-primary)]"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-2 py-1 text-xs bg-[var(--card)] border border-[var(--border)] rounded text-[var(--text-primary)]"
            >
              <option value="all">All Stages ({data.works.length})</option>
              <option value="recommended">Recommended ({counts.recommended})</option>
              <option value="sanctioned">Sanctioned ({counts.sanctioned})</option>
              <option value="completed">Completed ({counts.completed})</option>
            </select>
            <select
              value={agencyFilter}
              onChange={(e) => setAgencyFilter(e.target.value)}
              className="px-2 py-1 text-xs bg-[var(--card)] border border-[var(--border)] rounded text-[var(--text-primary)] max-w-[200px]"
            >
              <option value="all">All Implementing Agencies</option>
              {data.implementing_agencies.map((ag) => (
                <option key={ag.id} value={ag.ida_name}>
                  {ag.ida_name}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-2 py-1 text-xs bg-[var(--card)] border border-[var(--border)] rounded text-[var(--text-primary)]"
            >
              <option value="date_desc">Newest Date</option>
              <option value="amount_desc">Highest Amount</option>
            </select>
            <button
              type="button"
              onClick={exportCsv}
              className="px-2.5 py-1 text-xs font-medium rounded bg-[#355C48] text-white hover:opacity-90"
            >
              Export CSV
            </button>
          </div>
        </div>
        {filteredWorks.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No work records match your current search or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[520px]">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead className="sticky top-0 bg-[var(--card)] border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-4">Work Description</th>
                  <th className="py-2.5 px-4">Implementing Agency</th>
                  <th className="py-2.5 px-4">Rec. Date</th>
                  <th className="py-2.5 px-4 text-right">Recommended (INR)</th>
                  <th className="py-2.5 px-4 text-right">Actual (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-xs">
                {filteredWorks.slice(0, 150).map((w) => (
                  <tr key={w.id} className="hover:bg-[var(--background-secondary)]/40">
                    <td className="py-2.5 px-4 capitalize font-medium text-[var(--text-secondary)]">{w.work_status}</td>
                    <td className="py-2.5 px-4 text-[var(--text-primary)] max-w-md">{w.work_description}</td>
                    <td className="py-2.5 px-4 text-[var(--text-secondary)]">{w.ida_name || 'Unavailable'}</td>
                    <td className="py-2.5 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">{w.recommendation_date || '—'}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {w.recommended_amount_inr !== null ? formatCurrency(w.recommended_amount_inr) : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[#355C48] tabular-nums">
                      {w.actual_amount_inr !== null ? formatCurrency(w.actual_amount_inr) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 8. Data Provenance & Limitations */}
      <section id="provenance" className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md p-4 text-xs text-[var(--text-secondary)] space-y-1.5 scroll-mt-20">
        <p className="font-semibold text-[var(--text-primary)]">Data Limitations & Source Provenance</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Provenance: <span className="font-mono">{data.verification_status}</span> ({data.source_dataset}).</li>
          <li>Reporting dates: 21 June 2023 to 16 March 2024 (partial 17th Lok Sabha coverage, not complete 2019–2024 term).</li>
          <li>Released amounts are not present in the source dataset and remain NULL.</li>
          <li>Sector allocation is deterministically derived from work descriptions and is not an official source classification.</li>
        </ul>
      </section>
    </div>
  );
};
