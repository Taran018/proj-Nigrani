'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopContractor, SpendingByCategory, AIInsight } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';
import { DOSSIER_EASE, DossierProgressBar } from './DossierMotion';

interface ExpenditureTableProps {
  contractors: TopContractor[];
  categories: SpendingByCategory[];
  insights: AIInsight[];
  totalExpenditure: number;
  onInsightClick?: (insight: AIInsight) => void;
}

type TabType = 'contractors' | 'sectors' | 'anomalies';

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
  </svg>
);

const DownloadIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

const ArrowUpDown = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
  </svg>
);

export const ExpenditureTable: React.FC<ExpenditureTableProps> = ({
  contractors,
  categories,
  insights,
  totalExpenditure,
  onInsightClick,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('contractors');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(false);

  // Filter and sort contractors
  const filteredContractors = useMemo(() => {
    let list = contractors.map((c, index) => {
      const share = totalExpenditure > 0 ? (c.amount / totalExpenditure) * 100 : 0;
      return { ...c, rank: index + 1, share };
    });

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }

    list.sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount));
    return list;
  }, [contractors, searchQuery, sortAsc, totalExpenditure]);

  // Filter and sort categories
  const filteredCategories = useMemo(() => {
    let list = [...categories];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((cat) => cat.category.toLowerCase().includes(q));
    }
    list.sort((a, b) => (sortAsc ? a.amount - b.amount : b.amount - a.amount));
    return list;
  }, [categories, searchQuery, sortAsc]);

  // Filter anomalies
  const filteredAnomalies = useMemo(() => {
    let list = [...insights];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) => i.title.toLowerCase().includes(q) || i.finding.toLowerCase().includes(q),
      );
    }
    return list;
  }, [insights, searchQuery]);

  // Export CSV
  const handleExportCSV = () => {
    let csvContent = '';
    let filename = 'expenditure_data.csv';

    if (activeTab === 'contractors') {
      filename = 'top_contractors.csv';
      csvContent = 'Rank,Contractor Name,Amount (INR),Share (%)\n';
      filteredContractors.forEach((c) => {
        csvContent += `"${c.rank}","${c.name.replace(/"/g, '""')}","${c.amount}","${c.share.toFixed(2)}%"\n`;
      });
    } else if (activeTab === 'sectors') {
      filename = 'sector_expenditure.csv';
      csvContent = 'Category,Amount (INR),Percentage (%)\n';
      filteredCategories.forEach((cat) => {
        csvContent += `"${cat.category.replace(/"/g, '""')}","${cat.amount}","${cat.percentage.toFixed(2)}%"\n`;
      });
    } else {
      filename = 'forensic_findings.csv';
      csvContent = 'ID,Severity,Title,Finding\n';
      filteredAnomalies.forEach((a) => {
        csvContent += `"${a.id}","${a.severity}","${a.title.replace(/"/g, '""')}","${a.finding.replace(/"/g, '""')}"\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden shadow-none">
      {/* Table Header Bar */}
      <div className="p-3.5 sm:p-4 border-b border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Navigation Tabs (Horizontal scrollable on phone) */}
        <div className="flex items-center gap-1 p-0.5 bg-[var(--background)] rounded-md border border-[var(--border)] overflow-x-auto max-w-full">
          <button
            onClick={() => { setActiveTab('contractors'); setSearchQuery(''); }}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'contractors'
                ? 'bg-[#355C48] text-white shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Top Contractors ({contractors.length})
          </button>
          <button
            onClick={() => { setActiveTab('sectors'); setSearchQuery(''); }}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'sectors'
                ? 'bg-[#355C48] text-white shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sector Allocations ({categories.length})
          </button>
          <button
            onClick={() => { setActiveTab('anomalies'); setSearchQuery(''); }}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-all ${
              activeTab === 'anomalies'
                ? 'bg-[#355C48] text-white shadow-none'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Forensic Flags ({insights.length})
          </button>
        </div>

        {/* Controls: Search, Sort & Export */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-60 sm:flex-initial">
            <SearchIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              placeholder={`Search ${activeTab}…`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {activeTab !== 'anomalies' && (
              <button
                onClick={() => setSortAsc(!sortAsc)}
                title="Toggle sort direction by amount"
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors active:scale-95"
              >
                <ArrowUpDown className="w-3 h-3" />
                <span className="hidden sm:inline">{sortAsc ? 'Lowest' : 'Highest'}</span>
              </button>
            )}

            <button
              onClick={handleExportCSV}
              title="Download CSV"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[var(--background)] border border-[var(--border)] rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors active:scale-95 whitespace-nowrap"
            >
              <DownloadIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Content (Scrollable Container) */}
      <div className="overflow-x-auto overscroll-x-contain">
        <AnimatePresence mode="wait">
          {/* Tab 1: Top Contractors */}
          {activeTab === 'contractors' && (
            <motion.table
              key="contractors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: DOSSIER_EASE }}
              className="w-full text-left text-xs border-collapse min-w-[600px]"
            >
              <thead>
                <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)] text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-4 w-14 text-center">Rank</th>
                  <th className="py-2.5 px-4 min-w-[220px]">Contractor / Executing Agency</th>
                  <th className="py-2.5 px-4 text-right min-w-[140px]">Amount Disbursed</th>
                  <th className="py-2.5 px-4 min-w-[160px]">Expenditure Share</th>
                  <th className="py-2.5 px-4 text-center w-32">Concentration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredContractors.length > 0 ? (
                  filteredContractors.map((contractor, idx) => {
                    const isHighConcentration = contractor.share > 15;
                    const isModerateConcentration = contractor.share > 8 && contractor.share <= 15;

                    return (
                      <motion.tr
                        key={contractor.name}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(idx * 0.03, 0.24),
                          ease: DOSSIER_EASE,
                        }}
                        className="hover:bg-[var(--background)]/70 transition-colors duration-150"
                      >
                        <td className="py-3 px-4 text-center font-mono text-xs text-[var(--text-muted)]">
                          #{contractor.rank}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[var(--text-primary)] text-xs sm:text-sm">{contractor.name}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">MPLADS Executing Entity</p>
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-[var(--text-primary)] font-mono text-xs sm:text-sm tabular-nums">
                          {formatCurrency(contractor.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <DossierProgressBar
                                percentage={Math.min(100, contractor.share * 2.5)}
                                barClassName="bg-[#355C48]"
                              />
                            </div>
                            <span className="font-mono text-[11px] text-[var(--text-secondary)] w-10 text-right tabular-nums">
                              {contractor.share.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isHighConcentration ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]">
                              High Share
                            </span>
                          ) : isModerateConcentration ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]">
                              Moderate
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--success-bg)] text-[var(--success-text)] border border-[var(--success-border)]">
                              Distributed
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-[var(--text-muted)]">
                      No contractors matching &ldquo;{searchQuery}&rdquo;
                    </td>
                  </tr>
                )}
              </tbody>
            </motion.table>
          )}

          {/* Tab 2: Sector Allocations */}
          {activeTab === 'sectors' && (
            <motion.table
              key="sectors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: DOSSIER_EASE }}
              className="w-full text-left text-xs border-collapse min-w-[550px]"
            >
              <thead>
                <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)] text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-4 min-w-[200px]">Development Sector</th>
                  <th className="py-2.5 px-4 text-right min-w-[140px]">Allocated Spend</th>
                  <th className="py-2.5 px-4 min-w-[160px]">Budget Proportion</th>
                  <th className="py-2.5 px-4 text-center w-36">Policy Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((cat, idx) => {
                    const isPrimary = cat.percentage > 25;
                    const isSecondary = cat.percentage > 10 && cat.percentage <= 25;

                    return (
                      <motion.tr
                        key={cat.category}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(idx * 0.03, 0.24),
                          ease: DOSSIER_EASE,
                        }}
                        className="hover:bg-[var(--background)]/70 transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#355C48]" />
                            <span className="font-semibold text-xs sm:text-sm text-[var(--text-primary)]">
                              {cat.category}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-[var(--text-primary)] font-mono text-xs sm:text-sm tabular-nums">
                          {formatCurrency(cat.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <DossierProgressBar
                                percentage={Math.min(100, cat.percentage)}
                                barClassName="bg-[#A98245]"
                              />
                            </div>
                            <span className="font-mono text-[11px] text-[var(--text-secondary)] w-10 text-right tabular-nums">
                              {cat.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isPrimary ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20">
                              Primary Focus
                            </span>
                          ) : isSecondary ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--background-secondary)] text-[var(--text-secondary)] border border-[var(--border)]">
                              Secondary
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--background)] text-[var(--text-muted)] border border-[var(--border)]">
                              Supplementary
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-[var(--text-muted)]">
                      No sector categories matching &ldquo;{searchQuery}&rdquo;
                    </td>
                  </tr>
                )}
              </tbody>
            </motion.table>
          )}

          {/* Tab 3: Forensic Findings */}
          {activeTab === 'anomalies' && (
            <motion.table
              key="anomalies"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: DOSSIER_EASE }}
              className="w-full text-left text-xs border-collapse min-w-[650px]"
            >
              <thead>
                <tr className="bg-[var(--background-secondary)] border-b border-[var(--border)] text-[var(--text-secondary)] font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-4 w-28">Severity</th>
                  <th className="py-2.5 px-4 min-w-[200px]">Flagged Anomaly</th>
                  <th className="py-2.5 px-4 min-w-[300px]">Forensic Summary</th>
                  <th className="py-2.5 px-4 text-right w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredAnomalies.length > 0 ? (
                  filteredAnomalies.map((insight, idx) => {
                    const isHigh = insight.severity === 'High';
                    const isMed = insight.severity === 'Medium';

                    return (
                      <motion.tr
                        key={insight.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(idx * 0.03, 0.24),
                          ease: DOSSIER_EASE,
                        }}
                        className="hover:bg-[var(--background)]/70 transition-colors duration-150"
                      >
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium border ${
                              isHigh
                                ? 'bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]'
                                : isMed
                                ? 'bg-[var(--warning-bg)] text-[var(--warning-text)] border-[var(--warning-border)]'
                                : 'bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isHigh ? 'bg-[var(--danger)]' : isMed ? 'bg-[var(--warning)]' : 'bg-[var(--accent)]'
                              }`}
                            />
                            {insight.severity}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[var(--text-primary)] text-xs sm:text-sm font-serif">{insight.title}</p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">ID: ANOM-{insight.id}</p>
                        </td>
                        <td className="py-3 px-4 text-[var(--text-secondary)] leading-relaxed text-xs">
                          {insight.finding}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {onInsightClick && (
                            <button
                              onClick={() => onInsightClick(insight)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[var(--accent)] hover:text-white bg-[var(--background)] hover:bg-[#355C48] border border-[var(--border)] rounded-md transition-colors active:scale-95"
                            >
                              Inspect
                            </button>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-[var(--text-muted)]">
                      No forensic findings matching &ldquo;{searchQuery}&rdquo;
                    </td>
                  </tr>
                )}
              </tbody>
            </motion.table>
          )}
        </AnimatePresence>
      </div>

      {/* Table Footer */}
      <div className="p-3 bg-[var(--background-secondary)] border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] px-4">
        <span>
          Showing{' '}
          {activeTab === 'contractors'
            ? `${filteredContractors.length} of ${contractors.length} contractors`
            : activeTab === 'sectors'
            ? `${filteredCategories.length} of ${categories.length} sectors`
            : `${filteredAnomalies.length} of ${insights.length} forensic flags`}
        </span>
        <span className="font-medium text-[var(--text-secondary)] font-mono">
          Total Audited: {formatCurrency(totalExpenditure)}
        </span>
      </div>
    </div>
  );
};

export default ExpenditureTable;
