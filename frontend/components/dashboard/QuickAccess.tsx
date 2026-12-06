'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  DOSSIER_EASE,
  DOSSIER_VIEWPORT,
  staggerGridVariants,
  cardRevealVariants,
} from './DossierMotion';

interface QuickAccessProps {
  constituencySlug: string;
  mpName: string;
  mpEmail?: string;
  insightCount: number;
}

// Icons
const ForensicIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
  </svg>
);

const PolicyIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52v12.247c0 1.25-.972 2.29-2.217 2.378a48.874 48.874 0 0 1-4.033.125m-6.75-14.72c-.99.198-1.99.373-3 .52m3-.52v12.247c0 1.25.972 2.29 2.217 2.378a48.874 48.874 0 0 0 4.033.125m0 0v-7.5" />
  </svg>
);

const LegalIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.333A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.583V21" />
  </svg>
);

const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
  </svg>
);

export const QuickAccess: React.FC<QuickAccessProps> = ({
  constituencySlug,
  mpName,
  mpEmail,
  insightCount,
}) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 108;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleCardKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollTo(id);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          Intelligence &amp; Accountability Modules
        </h2>
        <span className="text-[10px] text-[var(--text-muted)] font-medium">
          3 Civic Action Templates (Requires AI Config)
        </span>
      </div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
        variants={staggerGridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={DOSSIER_VIEWPORT}
      >
        {/* Module 1: AI Forensic Investigator */}
        <motion.div
          role="button"
          tabIndex={0}
          aria-label="Jump to AI Forensic Investigator findings"
          variants={cardRevealVariants}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.18, ease: DOSSIER_EASE }}
          onClick={() => scrollTo('forensic-investigator')}
          onKeyDown={(e) => handleCardKeyDown(e, 'forensic-investigator')}
          className="group cursor-pointer bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md p-4 transition-colors duration-150 hover:shadow-sm flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="p-1.5 bg-[var(--danger-bg)] text-[var(--danger-text)] rounded-md transition-transform duration-150 group-hover:scale-105">
                <ForensicIcon className="w-4 h-4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]">
                {insightCount} Flags Active
              </span>
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] font-serif group-hover:text-[var(--accent)] transition-colors">
              AI Forensic Investigator
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Detects contractor clustering, disbursement anomalies, and temporal spending surges.
            </p>
          </div>
          <div className="mt-3.5 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
            <span className="text-[11px] text-[var(--accent)] font-medium">Inspect Findings</span>
            <ArrowRightIcon className="w-3.5 h-3.5 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-1" />
          </div>
        </motion.div>

        {/* Module 2: AI District Commissioner */}
        <motion.div
          role="button"
          tabIndex={0}
          aria-label="Jump to AI District Commissioner policy simulator"
          variants={cardRevealVariants}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.18, ease: DOSSIER_EASE }}
          onClick={() => scrollTo('district-commissioner')}
          onKeyDown={(e) => handleCardKeyDown(e, 'district-commissioner')}
          className="group cursor-pointer bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md p-4 transition-colors duration-150 hover:shadow-sm flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="p-1.5 bg-[var(--accent-light)] text-[var(--accent)] rounded-md transition-transform duration-150 group-hover:scale-105">
                <PolicyIcon className="w-4 h-4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20">
                Policy Benchmark
              </span>
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] font-serif group-hover:text-[var(--accent)] transition-colors">
              AI District Commissioner
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Generates optimal, needs-based budgetary models to evaluate policy alignment.
            </p>
          </div>
          <div className="mt-3.5 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
            <span className="text-[11px] text-[var(--accent)] font-medium">Simulate Allocation</span>
            <ArrowRightIcon className="w-3.5 h-3.5 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-1" />
          </div>
        </motion.div>

        {/* Module 3: AI Legal Assistant */}
        <motion.div
          variants={cardRevealVariants}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.18, ease: DOSSIER_EASE }}
        >
          <Link
            href={`/action/${constituencySlug}?mp=${encodeURIComponent(mpName)}&email=${encodeURIComponent(
              mpEmail || '',
            )}&status=Current`}
            className="group h-full bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md p-4 transition-colors duration-150 hover:shadow-sm flex flex-col justify-between block"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="p-1.5 bg-[var(--background-secondary)] text-[var(--text-secondary)] rounded-md transition-transform duration-150 group-hover:scale-105">
                  <LegalIcon className="w-4 h-4" />
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-[var(--background-secondary)] text-[var(--text-secondary)] border border-[var(--border)]">
                  Civic Action
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)] font-serif group-hover:text-[var(--accent)] transition-colors">
                AI Legal Assistant
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                Drafts enforceable RTI applications, First Appeals, and PIL litigation briefs for citizens.
              </p>
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
              <span className="text-[11px] text-[var(--accent)] font-medium">Draft Legal Documents</span>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default QuickAccess;
