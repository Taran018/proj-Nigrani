'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AIInsight, TopContractor } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';
import {
  DOSSIER_EASE,
  DOSSIER_VIEWPORT,
  DossierNumber,
  staggerGridVariants,
  cardRevealVariants,
  findingListVariants,
  findingItemVariants,
  badgeFadeVariants,
} from './DossierMotion';

interface ForensicInvestigatorProps {
  insights: AIInsight[];
  contractors: TopContractor[];
  totalExpenditure: number;
  onInsightClick: (insight: AIInsight) => void;
}

const SearchEyeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
  </svg>
);

const DocumentSearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m5.231 13.481L15 17.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v16.5c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Zm3.75 11.625a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
  </svg>
);

const ScaleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52v12.247c0 1.25-.972 2.29-2.217 2.378a48.874 48.874 0 0 1-4.033.125m-6.75-14.72c-.99.198-1.99.373-3 .52m3-.52v12.247c0 1.25.972 2.29 2.217 2.378a48.874 48.874 0 0 0 4.033.125m0 0v-7.5" />
  </svg>
);

const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

const severityStyles = {
  High: {
    badge: 'bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]',
    dot: 'bg-[var(--danger)]',
    pill: 'High Priority Anomaly',
    border: 'border-l-2 border-l-[var(--danger)]',
    riskWeight: 'Elevated Scrutiny',
    expandBg: 'bg-[var(--danger-bg)]/40',
  },
  Medium: {
    badge: 'bg-[var(--warning-bg)] text-[var(--warning-text)] border-[var(--warning-border)]',
    dot: 'bg-[var(--warning)]',
    pill: 'Moderate Variance',
    border: 'border-l-2 border-l-[var(--warning)]',
    riskWeight: 'Audit Inquiry',
    expandBg: 'bg-[var(--warning-bg)]/40',
  },
  Low: {
    badge: 'bg-[var(--accent-light)] text-[var(--accent-dark)] border-[var(--accent)]/20',
    dot: 'bg-[var(--accent)]',
    pill: 'Procedural Flag',
    border: 'border-l-2 border-l-[var(--accent)]',
    riskWeight: 'Standard Advisory',
    expandBg: 'bg-[var(--accent-light)]/40',
  },
};

// Expand/collapse animation variants (height auto trick via overflow hidden)
const expandVariants: import('framer-motion').Variants = {
  collapsed: { height: 0, opacity: 0 },
  expanded:  {
    height: 'auto',
    opacity: 1,
    transition: { height: { duration: 0.3, ease: DOSSIER_EASE }, opacity: { duration: 0.2, delay: 0.08 } },
  },
};
const collapseVariants: import('framer-motion').Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: { height: { duration: 0.22, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.12 } },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
  },
};

export const ForensicInvestigator: React.FC<ForensicInvestigatorProps> = ({
  insights,
  contractors,
  totalExpenditure,
  onInsightClick,
}) => {
  const [activeSeverityFilter, setActiveSeverityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const highCount   = insights.filter((i) => i.severity === 'High').length;
  const mediumCount = insights.filter((i) => i.severity === 'Medium').length;
  const lowCount    = insights.filter((i) => i.severity === 'Low').length;

  // Contractor concentration calculations
  const top2Amount = contractors.slice(0, 2).reduce((sum, c) => sum + c.amount, 0);
  const top2Share  = totalExpenditure > 0 ? (top2Amount / totalExpenditure) * 100 : 0;
  const top5Amount = contractors.slice(0, 5).reduce((sum, c) => sum + c.amount, 0);
  const top5Share  = totalExpenditure > 0 ? (top5Amount / totalExpenditure) * 100 : 0;

  const filteredInsights = activeSeverityFilter === 'All'
    ? insights
    : insights.filter((i) => i.severity === activeSeverityFilter);

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4">
      {/* 1. Legal / Ethical Distinction Disclaimer Banner */}
      <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 bg-[var(--card)] text-[var(--accent)] border border-[var(--border)] rounded-md flex-shrink-0 mt-0.5">
            <ScaleIcon className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="font-semibold text-[var(--text-primary)]">
              Forensic Integrity &amp; Evidentiary Disclaimer
            </p>
            <p className="text-[var(--text-secondary)] mt-0.5 leading-relaxed text-[11px]">
              Detected anomalies represent statistical outliers, vendor clustering, and timing variances in public expenditure reports.
              These indicators highlight items warranting formal statutory inquiry; they do not constitute judicial determinations of wrongdoing.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="px-2 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[10px] font-medium text-[var(--text-secondary)] font-mono">
            Audit v2.4
          </span>
        </div>
      </div>

      {/* 2. Investigation Overview & Suspicious Activity Metrics */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        variants={staggerGridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={DOSSIER_VIEWPORT}
      >
        <motion.div variants={cardRevealVariants} className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
              Forensic Risk Level
            </p>
            <span className={`w-1.5 h-1.5 rounded-full ${highCount > 0 ? 'bg-[var(--danger)]' : 'bg-[var(--warning)]'}`} />
          </div>
          <p className="text-lg font-bold text-[var(--text-primary)] font-serif">
            {highCount > 1 ? 'Elevated Audit Priority' : highCount === 1 ? 'Moderate Scrutiny' : 'Standard Advisory'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {highCount} High · {mediumCount} Moderate · {lowCount} Advisory
          </p>
        </motion.div>

        <motion.div variants={cardRevealVariants} className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
              Top 2 Agency Concentration
            </p>
            <motion.span
              variants={badgeFadeVariants}
              className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${top2Share > 25 ? 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]' : 'bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]'}`}
            >
              {top2Share > 25 ? 'Clustered' : 'Moderate'}
            </motion.span>
          </div>
          <p className="text-lg font-bold text-[var(--text-primary)] font-mono tabular-nums">
            <DossierNumber value={top2Share} format={(n) => `${n.toFixed(1)}%`} />{' '}
            <span className="text-xs font-normal text-[var(--text-muted)] font-sans">of funds</span>
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            <DossierNumber value={top2Amount} format={(n) => formatCurrency(Math.round(n))} /> disbursed to 2 primary entities
          </p>
        </motion.div>

        <motion.div variants={cardRevealVariants} className="bg-[var(--card)] border border-[var(--border)] rounded-md p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
              Top 5 Agency Concentration
            </p>
            <motion.span
              variants={badgeFadeVariants}
              className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20"
            >
              Cumulative
            </motion.span>
          </div>
          <p className="text-lg font-bold text-[var(--text-primary)] font-mono tabular-nums">
            <DossierNumber value={top5Share} format={(n) => `${n.toFixed(1)}%`} />{' '}
            <span className="text-xs font-normal text-[var(--text-muted)] font-sans">of funds</span>
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            <DossierNumber value={top5Amount} format={(n) => formatCurrency(Math.round(n))} /> across top 5 contractors
          </p>
        </motion.div>
      </motion.div>

      {/* 3. Severity Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1 p-0.5 bg-[var(--background)] border border-[var(--border)] rounded-md text-xs">
          {(['All', 'High', 'Medium', 'Low'] as const).map((filter) => {
            const count = filter === 'All' ? insights.length : filter === 'High' ? highCount : filter === 'Medium' ? mediumCount : lowCount;
            const isActive = activeSeverityFilter === filter;
            const activeClass =
              filter === 'All'    ? 'bg-[#355C48] text-white' :
              filter === 'High'   ? 'bg-[var(--danger)] text-white' :
              filter === 'Medium' ? 'bg-[var(--warning)] text-white' :
                                    'bg-[#A98245] text-white';
            return (
              <button
                key={filter}
                onClick={() => setActiveSeverityFilter(filter)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${isActive ? activeClass : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              >
                {filter === 'All' ? `All (${count})` : filter === 'Medium' ? `Moderate (${count})` : filter === 'Low' ? `Advisory (${count})` : `${filter} (${count})`}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          Click any card to expand details or open full dossier
        </p>
      </div>

      {/* 4. Investigation Result Cards — with expand/collapse */}
      <motion.div
        className="space-y-2"
        variants={findingListVariants}
        initial="hidden"
        whileInView="visible"
        viewport={DOSSIER_VIEWPORT}
      >
        <AnimatePresence initial={false}>
          {filteredInsights.length > 0 ? (
            filteredInsights.map((insight, idx) => {
              const config = severityStyles[insight.severity] || severityStyles.Low;
              const isExpanded = expandedId === insight.id;

              return (
                <motion.div
                  key={insight.id}
                  layout
                  variants={findingItemVariants}
                  className={`bg-[var(--card)] border border-[var(--border)] ${config.border} rounded-md overflow-hidden transition-shadow duration-150 ${isExpanded ? 'shadow-sm border-[var(--border-strong)]' : ''}`}
                >
                  {/* Card header — always visible, click to expand */}
                  <button
                    className="w-full text-left p-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset"
                    onClick={() => toggleExpand(insight.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`finding-detail-${insight.id}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] pt-0.5 flex-shrink-0">
                          #{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] font-serif group-hover:text-[var(--accent)] transition-colors truncate">
                            {insight.title}
                          </h3>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                            Audit Protocol: ANOM-{insight.id} · Evidentiary Pattern Check
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start flex-shrink-0">
                        <motion.span
                          variants={badgeFadeVariants}
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-medium border ${config.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                          {config.pill}
                        </motion.span>
                        {/* Expand toggle chevron */}
                        <motion.span
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2, ease: DOSSIER_EASE }}
                          className="text-[var(--text-muted)] flex-shrink-0"
                          aria-hidden
                        >
                          <ChevronDownIcon className="w-3.5 h-3.5" />
                        </motion.span>
                      </div>
                    </div>

                    {/* Finding summary — always visible */}
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-5">
                      {insight.finding}
                    </p>
                  </button>

                  {/* Expanded details */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key="expanded"
                        id={`finding-detail-${insight.id}`}
                        initial="collapsed"
                        animate="expanded"
                        exit="collapsed"
                        variants={{ ...expandVariants, ...collapseVariants }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className={`px-4 pb-4 pl-9 border-t border-[var(--border)] ${config.expandBg}`}>
                          <div className="pt-3 space-y-3">
                            {/* Evidence & risk weight row */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                                <DocumentSearchIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                                <span>Evidence Linked from Parliamentary Reports</span>
                                <span>·</span>
                                <span className="font-medium text-[var(--text-secondary)]">{config.riskWeight}</span>
                              </div>
                            </div>

                            {/* CTA button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onInsightClick(insight);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] hover:bg-[var(--background-secondary)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-medium text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <SearchEyeIcon className="w-3.5 h-3.5" />
                              Open Full Forensic Dossier
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 text-center bg-[var(--card)] border border-[var(--border)] rounded-md text-xs text-[var(--text-muted)]"
            >
              No findings matching the &ldquo;{activeSeverityFilter}&rdquo; filter.
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default ForensicInvestigator;
