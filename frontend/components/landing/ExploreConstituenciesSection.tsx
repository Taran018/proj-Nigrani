'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Constituency } from '@/lib/types';
import {
  EASE_INSTITUTIONAL,
  VIEWPORT_CONFIG,
  fadeUpVariants,
  staggerContainerVariants,
} from './MotionPrimitives';

interface ExploreConstituenciesSectionProps {
  constituencies: Constituency[];
  isLoading?: boolean;
  error?: string | null;
}

const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const statusBadgeMap = {
  Current: { className: 'lp-badge-success', label: 'Up to date' },
  Outdated: { className: 'lp-badge-warning', label: 'Outdated' },
  Missing: { className: 'lp-badge-error', label: 'Missing' },
};

export const ExploreConstituenciesSection: React.FC<ExploreConstituenciesSectionProps> = ({
  constituencies,
  isLoading = false,
  error = null,
}) => {
  // Select a balanced, representative preview of up to 6 records
  const previewRecords = React.useMemo(() => {
    const current = constituencies.filter((c) => c.transparency_status === 'Current').slice(0, 3);
    const outdated = constituencies.filter((c) => c.transparency_status === 'Outdated').slice(0, 1);
    const missing = constituencies.filter((c) => c.transparency_status === 'Missing').slice(0, 2);
    const combined = [...current, ...outdated, ...missing];
    if (combined.length < 6) {
      const ids = new Set(combined.map((c) => c.id));
      for (const item of constituencies) {
        if (combined.length >= 6) break;
        if (!ids.has(item.id)) {
          combined.push(item);
          ids.add(item.id);
        }
      }
    }
    return combined.slice(0, 6);
  }, [constituencies]);

  return (
    <section
      id="constituencies"
      className="lp-section border-b scroll-mt-16"
      style={{
        backgroundColor: 'var(--lp-ivory)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          <div className="max-w-2xl space-y-3">
            <p className="lp-eyebrow">Constituency Registry</p>
            <h2 className="lp-h1">Explore Parliamentary Constituencies.</h2>
            <p className="lp-body">
              Inspect verified expenditure dossiers or initiate statutory disclosure requests for
              seats with pending reports.
            </p>
          </div>

          <Link href="/dashboard" className="lp-btn-primary w-full sm:w-auto self-start md:self-auto group">
            <span>Explore All Constituencies</span>
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {error ? (
          <div
            className="p-5 rounded-md border text-sm"
            style={{
              backgroundColor: 'var(--lp-error-bg)',
              borderColor: 'var(--lp-error-border)',
              color: 'var(--lp-error)',
            }}
          >
            Unable to load constituency previews: {error}
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="lp-surface p-5 h-32 animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
          >
            {previewRecords.map((c) => {
              const slug = c.constituency_name.toLowerCase().replace(/\s+/g, '-');
              const isActionable =
                c.transparency_status === 'Missing' || c.transparency_status === 'Outdated';
              const href = isActionable
                ? `/action/${slug}?mp=${encodeURIComponent(c.mp_name)}&email=${encodeURIComponent(
                    c.mp_email || '',
                  )}&status=${encodeURIComponent(c.transparency_status)}&lastDate=${encodeURIComponent(
                    c.last_report_date || '',
                  )}`
                : `/dashboard/${slug}`;
              const badge = statusBadgeMap[c.transparency_status] || statusBadgeMap.Current;

              return (
                <motion.div
                  key={c.id}
                  variants={fadeUpVariants}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_INSTITUTIONAL }}
                >
                  <Link
                    href={href}
                    className="lp-surface p-5 h-full flex flex-col justify-between gap-4 transition-colors duration-200 group hover:border-[var(--lp-border-strong)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3
                          className="font-serif text-lg font-semibold leading-snug transition-colors duration-200 group-hover:text-[var(--lp-forest)]"
                          style={{ color: 'var(--lp-text-primary)' }}
                        >
                          {c.constituency_name}
                        </h3>
                        <p className="text-xs mt-1 truncate" style={{ color: 'var(--lp-text-secondary)' }}>
                          MP: {c.mp_name}
                        </p>
                      </div>
                      <span className={`${badge.className} flex-shrink-0`}>{badge.label}</span>
                    </div>

                    <div
                      className="pt-3 border-t flex items-center justify-between text-xs"
                      style={{ borderColor: 'var(--lp-border)', color: 'var(--lp-text-muted)' }}
                    >
                      <span>{c.state}</span>
                      <span
                        className="inline-flex items-center gap-1 font-medium"
                        style={{ color: 'var(--lp-forest)' }}
                      >
                        {isActionable ? 'Action Workspace' : 'View Dossier'}
                        <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default ExploreConstituenciesSection;
