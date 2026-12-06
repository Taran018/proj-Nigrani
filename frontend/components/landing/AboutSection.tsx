'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  VIEWPORT_CONFIG,
  fadeUpVariants,
  slideLeftVariants,
  slideRightVariants,
  staggerContainerVariants,
} from './MotionPrimitives';

const PILLARS = [
  {
    number: 'I',
    title: 'Transparency',
    description:
      'Transforming fragmented, scanned parliamentary PDF disclosures into structured, itemized expenditure ledgers open to public inspection.',
  },
  {
    number: 'II',
    title: 'Accountability',
    description:
      'Surfacing vendor concentration, sector imbalances, and missing statutory filings alongside enforceable RTI and First Appeal pathways.',
  },
  {
    number: 'III',
    title: 'Accessibility',
    description:
      'Presenting complex MPLADS fund allocations in plain language and clear visualisations for citizens, journalists, and researchers.',
  },
];

const FRAMEWORK_LAYERS = [
  {
    code: 'LAYER 01',
    title: 'Statutory Source Documents',
    detail: '16th Lok Sabha MPLADS District & MoSPI Disbursement Reports',
  },
  {
    code: 'LAYER 02',
    title: 'Structured Forensic Analysis',
    detail: 'Sector categorization, contractor clustering & anomaly flagging',
  },
  {
    code: 'LAYER 03',
    title: 'Normative Policy Benchmark',
    detail: 'District Commissioner allocation comparison against local needs',
  },
  {
    code: 'LAYER 04',
    title: 'Civic Legal Instruments',
    detail: 'Section 6(1) RTI, Section 19(1) Appeal & Art. 226 PIL Briefs',
  },
];

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="lp-section border-b scroll-mt-16 overflow-x-clip"
      style={{
        backgroundColor: 'var(--lp-ivory)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Enters from Left */}
          <motion.div
            className="lg:col-span-6 space-y-8"
            variants={slideLeftVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
          >
            <div className="space-y-4">
              <p className="lp-eyebrow">Our Mission</p>
              <h2 className="lp-h1">Making Public Expenditure More Transparent.</h2>
              <p className="lp-lead">
                Every Member of Parliament is entrusted with ₹5 Crore annually under MPLADS for
                local area development. Project Nigrani bridges the gap between statutory filings
                and meaningful citizen oversight.
              </p>
            </div>

            <motion.div
              className="divide-y border-t border-b"
              style={{ borderColor: 'var(--lp-border)' }}
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
            >
              {PILLARS.map((pillar) => (
                <motion.div
                  key={pillar.title}
                  variants={fadeUpVariants}
                  className="py-5 flex items-start gap-4"
                  style={{ borderColor: 'var(--lp-border)' }}
                >
                  <span
                    className="w-6 flex-shrink-0 font-serif text-base font-semibold pt-0.5"
                    style={{ color: 'var(--lp-gold)' }}
                  >
                    {pillar.number}.
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="lp-h3">{pillar.title}</h3>
                    <p className="lp-body">{pillar.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column: Enters from Right */}
          <motion.div
            className="lg:col-span-6"
            variants={slideRightVariants}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
          >
            <div className="lp-surface-elevated p-6 sm:p-8">
              <div
                className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b"
                style={{ borderColor: 'var(--lp-border)' }}
              >
                <div>
                  <p className="lp-eyebrow">Accountability Architecture</p>
                  <p
                    className="font-serif text-lg font-semibold mt-0.5"
                    style={{ color: 'var(--lp-text-primary)' }}
                  >
                    From Raw Filings to Public Scrutiny
                  </p>
                </div>
                <span className="lp-badge-success">4-Layer Pipeline</span>
              </div>

              <motion.div
                className="space-y-3"
                variants={staggerContainerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_CONFIG}
              >
                {FRAMEWORK_LAYERS.map((layer, index) => (
                  <motion.div
                    key={layer.code}
                    variants={fadeUpVariants}
                    className="p-4 rounded-md border flex items-start justify-between gap-4"
                    style={{
                      backgroundColor: index === 0 ? 'var(--lp-ivory)' : 'var(--lp-white)',
                      borderColor: 'var(--lp-border)',
                    }}
                  >
                    <div className="space-y-1">
                      <span
                        className="text-[10px] font-semibold uppercase tracking-widest block"
                        style={{ color: 'var(--lp-forest)' }}
                      >
                        {layer.code}
                      </span>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: 'var(--lp-text-primary)' }}
                      >
                        {layer.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--lp-text-secondary)' }}>
                        {layer.detail}
                      </p>
                    </div>
                    <span
                      className="text-xs font-mono font-medium px-2 py-0.5 rounded flex-shrink-0"
                      style={{
                        backgroundColor: 'var(--lp-ivory-alt)',
                        color: 'var(--lp-text-secondary)',
                      }}
                    >
                      0{index + 1}
                    </span>
                  </motion.div>
                ))}
              </motion.div>

              <div
                className="mt-6 pt-4 border-t text-xs flex flex-wrap items-center justify-between gap-2"
                style={{ borderColor: 'var(--lp-border)', color: 'var(--lp-text-muted)' }}
              >
                <span>Grounded in RTI Act, 2005 · Sec. 4(1)(b)</span>
                <span style={{ color: 'var(--lp-gold)' }}>Civic Audit Standard</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
