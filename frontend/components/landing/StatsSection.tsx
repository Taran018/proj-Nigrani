'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  AnimatedCounter,
  VIEWPORT_CONFIG,
  fadeUpVariants,
  staggerContainerVariants,
} from './MotionPrimitives';

interface StatsSectionProps {
  total: number;
  current: number;
  outdated: number;
  missing: number;
  isLoading?: boolean;
  error?: string | null;
}

export const StatsSection: React.FC<StatsSectionProps> = ({
  total,
  current,
  outdated,
  missing,
  isLoading = false,
  error = null,
}) => {
  const metrics = [
    {
      label: 'Total Constituencies',
      value: total,
      note: 'Parliamentary seats indexed in the public registry',
      accent: 'var(--lp-gold)',
    },
    {
      label: 'Up to Date',
      value: current,
      note: 'Verified expenditure reports available for audit',
      accent: 'var(--lp-success)',
    },
    {
      label: 'Outdated',
      value: outdated,
      note: 'Published filings requiring periodic statutory updates',
      accent: 'var(--lp-warning)',
    },
    {
      label: 'Missing',
      value: missing,
      note: 'Constituencies awaiting public disclosure under RTI',
      accent: 'var(--lp-error)',
    },
  ];

  return (
    <section
      className="lp-section-tight border-b"
      style={{
        backgroundColor: 'var(--lp-white)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          <div>
            <p className="lp-eyebrow mb-2">Live Registry Status</p>
            <h2 className="lp-h2">Transparency at a Glance</h2>
          </div>
          <p className="lp-caption max-w-sm">
            Real-time compliance breakdown aggregated from the Project Nigrani parliamentary
            constituency database.
          </p>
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
            Unable to load live constituency statistics: {error}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px border"
            style={{
              backgroundColor: 'var(--lp-border)',
              borderColor: 'var(--lp-border)',
            }}
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
          >
            {metrics.map((metric) => (
              <motion.div
                key={metric.label}
                variants={fadeUpVariants}
                className="p-6 sm:p-7 flex flex-col justify-between"
                style={{ backgroundColor: 'var(--lp-white)' }}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--lp-text-secondary)' }}
                  >
                    {metric.label}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: metric.accent }}
                  />
                </div>

                {isLoading ? (
                  <div
                    className="h-10 w-20 rounded animate-pulse mb-2"
                    style={{ backgroundColor: 'var(--lp-ivory-alt)' }}
                  />
                ) : (
                  <p
                    className="font-serif text-4xl sm:text-[2.75rem] font-semibold lp-numeric leading-none mb-2.5"
                    style={{ color: 'var(--lp-text-primary)' }}
                  >
                    <AnimatedCounter value={metric.value} />
                  </p>
                )}

                <p className="lp-caption">{metric.note}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default StatsSection;
