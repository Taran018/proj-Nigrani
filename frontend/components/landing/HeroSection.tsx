'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { EASE_INSTITUTIONAL } from './MotionPrimitives';

interface HeroSectionProps {
  totalConstituencies: number;
  currentCount: number;
  actionRequiredCount: number;
}

const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const heroContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.04,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_INSTITUTIONAL },
  },
};

const ctaContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalConstituencies,
  currentCount,
  actionRequiredCount,
}) => {
  const coveragePct =
    totalConstituencies > 0 ? Math.round((currentCount / totalConstituencies) * 100) : 0;

  return (
    <section
      id="top"
      className="lp-section border-b"
      style={{
        backgroundColor: 'var(--lp-ivory)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Editorial Column */}
          <motion.div
            className="lg:col-span-7 space-y-6"
            variants={heroContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.p className="lp-eyebrow" variants={heroItem}>
              PUBLIC FINANCE TRANSPARENCY | 16TH LOK SABHA 2014–2019
            </motion.p>

            <motion.h1 className="lp-display" variants={heroItem}>
              Public Money.{' '}
              <span style={{ color: 'var(--lp-forest)' }}>Parliamentary Accountability.</span>
            </motion.h1>

            <motion.p className="lp-lead max-w-2xl" variants={heroItem}>
              An independent transparency initiative bringing MPLADS expenditure records into a
              structured, accessible platform to help citizens explore parliamentary fund
              utilisation.
            </motion.p>

            <motion.div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2" variants={ctaContainer}>
              <motion.div variants={heroItem} className="w-full sm:w-auto">
                <Link href="/dashboard" className="lp-btn-primary w-full sm:w-auto group">
                  <span>Explore Constituencies</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
              <motion.div variants={heroItem} className="w-full sm:w-auto">
                <a href="#about" className="lp-btn-secondary w-full sm:w-auto">
                  Discover Our Mission
                </a>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right Institutional Dossier Summary */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE_INSTITUTIONAL }}
          >
            <div className="lp-surface-elevated p-6 sm:p-7">
              <div
                className="flex items-center justify-between pb-4 mb-5 border-b"
                style={{ borderColor: 'var(--lp-border)' }}
              >
                <div>
                  <p className="lp-eyebrow">Statutory Mandate</p>
                  <p
                    className="font-serif text-base font-semibold mt-0.5"
                    style={{ color: 'var(--lp-text-primary)' }}
                  >
                    MPLADS Parliamentary Ledger
                  </p>
                </div>
                <span className="lp-badge-gold">MoSPI · RTI Act</span>
              </div>

              <div className="space-y-4">
                <div
                  className="flex items-baseline justify-between gap-3 py-2.5 border-b"
                  style={{ borderColor: 'var(--lp-border)' }}
                >
                  <span className="text-xs font-medium" style={{ color: 'var(--lp-text-secondary)' }}>
                    5-Year Term Entitlement
                  </span>
                  <span
                    className="text-sm sm:text-base font-semibold lp-numeric text-right whitespace-nowrap"
                    style={{ color: 'var(--lp-text-primary)' }}
                  >
                    ₹25.00 Crore / Seat
                  </span>
                </div>

                <div
                  className="flex items-baseline justify-between gap-3 py-2.5 border-b"
                  style={{ borderColor: 'var(--lp-border)' }}
                >
                  <span className="text-xs font-medium" style={{ color: 'var(--lp-text-secondary)' }}>
                    Constituencies Tracked
                  </span>
                  <span
                    className="text-sm sm:text-base font-semibold lp-numeric text-right whitespace-nowrap"
                    style={{ color: 'var(--lp-text-primary)' }}
                  >
                    {totalConstituencies} Seats
                  </span>
                </div>

                <div
                  className="flex items-baseline justify-between gap-3 py-2.5 border-b"
                  style={{ borderColor: 'var(--lp-border)' }}
                >
                  <span className="text-xs font-medium" style={{ color: 'var(--lp-text-secondary)' }}>
                    Constituency Coverage
                  </span>
                  <span
                    className="text-sm sm:text-base font-semibold lp-numeric text-right whitespace-nowrap"
                    style={{ color: 'var(--lp-forest)' }}
                  >
                    {coveragePct}% ({currentCount} Current)
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-3 pt-1">
                  <span className="text-xs font-medium" style={{ color: 'var(--lp-text-secondary)' }}>
                    Pending Disclosure Action
                  </span>
                  <span
                    className="text-sm sm:text-base font-semibold lp-numeric text-right whitespace-nowrap"
                    style={{ color: 'var(--lp-warning)' }}
                  >
                    {actionRequiredCount} Constituencies
                  </span>
                </div>
              </div>

              <div
                className="mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ borderColor: 'var(--lp-border)', color: 'var(--lp-text-muted)' }}
              >
                <span>Source: Official Lok Sabha &amp; MoSPI Filings</span>
                <Link
                  href="/dashboard"
                  className="font-medium underline underline-offset-4 transition-opacity hover:opacity-80"
                  style={{ color: 'var(--lp-forest)' }}
                >
                  Open Registry
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
