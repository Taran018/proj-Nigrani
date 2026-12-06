'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { VIEWPORT_CONFIG, fadeUpVariants, staggerContainerVariants } from './MotionPrimitives';

const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export const FinalCtaSection: React.FC = () => {
  return (
    <section
      className="lp-section border-b"
      style={{
        backgroundColor: 'var(--lp-white)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <motion.div
          className="p-6 sm:p-10 lg:p-14 rounded-lg border flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          style={{
            backgroundColor: 'var(--lp-ivory)',
            borderColor: 'var(--lp-border)',
          }}
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          <motion.div className="max-w-2xl space-y-3" variants={fadeUpVariants}>
            <p className="lp-eyebrow">Public Oversight</p>
            <h2 className="lp-h1">Transparency Begins With Access.</h2>
            <p className="lp-lead">
              Explore constituency-level information and take a closer look at parliamentary
              expenditure records.
            </p>
          </motion.div>

          <motion.div className="w-full sm:w-auto flex-shrink-0" variants={fadeUpVariants}>
            <Link href="/dashboard" className="lp-btn-primary w-full sm:w-auto px-6 py-3 group">
              <span>Explore the Dashboard</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default FinalCtaSection;
