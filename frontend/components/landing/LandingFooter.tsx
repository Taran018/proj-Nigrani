'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Logo from '@/components/ui/Logo';
import { VIEWPORT_CONFIG, fadeUpVariants, staggerContainerVariants } from './MotionPrimitives';

export const LandingFooter: React.FC = () => {
  return (
    <footer
      className="py-12 sm:py-16"
      style={{ backgroundColor: 'var(--lp-ivory)' }}
    >
      <div className="lp-container">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b"
          style={{ borderColor: 'var(--lp-border)' }}
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          {/* Brand & Description */}
          <motion.div className="md:col-span-5 space-y-4" variants={fadeUpVariants}>
            <Logo />
            <p className="lp-body max-w-sm">
              Project Nigrani is an independent public finance transparency platform dedicated to
              making parliamentary MPLADS expenditure records structured, auditable, and accessible.
            </p>
          </motion.div>

          {/* Navigation Links */}
          <motion.div className="md:col-span-3 space-y-3" variants={fadeUpVariants}>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--lp-text-primary)' }}
            >
              Navigation
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#top" className="hover:underline underline-offset-4 transition-colors hover:text-[var(--lp-text-primary)]" style={{ color: 'var(--lp-text-secondary)' }}>
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:underline underline-offset-4 transition-colors hover:text-[var(--lp-text-primary)]" style={{ color: 'var(--lp-text-secondary)' }}>
                  About
                </a>
              </li>
              <li>
                <a href="#transparency" className="hover:underline underline-offset-4 transition-colors hover:text-[var(--lp-text-primary)]" style={{ color: 'var(--lp-text-secondary)' }}>
                  Transparency
                </a>
              </li>
              <li>
                <a href="#constituencies" className="hover:underline underline-offset-4 transition-colors hover:text-[var(--lp-text-primary)]" style={{ color: 'var(--lp-text-secondary)' }}>
                  Constituencies
                </a>
              </li>
              <li>
                <Link href="/dashboard" className="font-medium hover:underline underline-offset-4 transition-opacity hover:opacity-85" style={{ color: 'var(--lp-forest)' }}>
                  Dashboard
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Statutory References */}
          <motion.div className="md:col-span-4 space-y-3" variants={fadeUpVariants}>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--lp-text-primary)' }}
            >
              Statutory References
            </p>
            <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--lp-text-secondary)' }}>
              <li>MPLADS Operational Guidelines — Ministry of Statistics &amp; Programme Implementation (MoSPI)</li>
              <li>Right to Information Act, 2005 — Section 4(1)(b) Proactive Disclosure &amp; Section 6(1)</li>
              <li>16th Lok Sabha Constituency Records (2014–2019 Parliamentary Term)</li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Bottom Disclaimer */}
        <motion.div
          className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs leading-relaxed"
          style={{ color: 'var(--lp-text-muted)' }}
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          <p>
            Data Disclaimer: Expenditure figures and audit flags are derived from public
            parliamentary filings. Statistical anomaly indicators highlight patterns for civic
            inquiry and do not constitute judicial determinations.
          </p>
          <p className="whitespace-nowrap">
            © {new Date().getFullYear()} Project Nigrani
          </p>
        </motion.div>
      </div>
    </footer>
  );
};

export default LandingFooter;
