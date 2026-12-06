'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useInView } from 'framer-motion';
import { EASE_INSTITUTIONAL, VIEWPORT_CONFIG, fadeUpVariants } from './MotionPrimitives';

const STEPS = [
  {
    number: '01',
    title: 'Access the Records',
    subtitle: 'Statutory Document Collection',
    description:
      'We gather official MPLADS expenditure reports, district utilisation certificates, and constituency disclosure statuses across parliamentary records.',
  },
  {
    number: '02',
    title: 'Organise the Information',
    subtitle: 'Structured Audit & Categorisation',
    description:
      'Unstructured reports are parsed into standardised datasets—grouping spending by development sector, executing contractor, and sanctioned amount.',
  },
  {
    number: '03',
    title: 'Enable Public Scrutiny',
    subtitle: 'Interactive Dossiers & Civic Action',
    description:
      'Citizens inspect expenditure dashboards, review algorithmic anomaly flags, or generate statutory RTI applications where records remain missing.',
  },
];

const TimelineStep: React.FC<{
  step: (typeof STEPS)[number];
  index: number;
}> = ({ step, index }) => {
  const stepRef = useRef<HTMLDivElement>(null);
  const isActive = useInView(stepRef, { amount: 0.45, once: false });

  return (
    <motion.div
      ref={stepRef}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration: 0.55, delay: index * 0.08, ease: EASE_INSTITUTIONAL }}
      className="relative flex flex-col"
    >
      {/* Step Marker */}
      <div className="flex items-center lg:items-start gap-4 mb-6">
        <div
          className="relative z-10 w-12 h-12 rounded-md flex items-center justify-center font-serif text-lg font-semibold border transition-colors duration-300 flex-shrink-0"
          style={{
            backgroundColor: isActive ? 'var(--lp-forest)' : 'var(--lp-ivory)',
            borderColor: isActive ? 'var(--lp-forest)' : 'var(--lp-border-strong)',
            color: isActive ? '#FFFFFF' : 'var(--lp-forest)',
          }}
        >
          {step.number}
        </div>
        <span className="lp-eyebrow lg:pt-0.5 lg:-translate-y-0.5">{step.subtitle}</span>
      </div>

      {/* Step Content */}
      <div
        className="border-l-2 lg:border-l-0 pl-5 lg:pl-0 space-y-2.5 transition-colors duration-300"
        style={{ borderColor: isActive ? 'var(--lp-forest)' : 'var(--lp-border)' }}
      >
        <h3 className="lp-h3">
          {step.number} — {step.title}
        </h3>
        <p className="lp-body">{step.description}</p>
      </div>
    </motion.div>
  );
};

export const HowItWorksSection: React.FC = () => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 52%'],
  });

  return (
    <section
      id="transparency"
      className="lp-section border-b scroll-mt-16"
      style={{
        backgroundColor: 'var(--lp-white)',
        borderColor: 'var(--lp-border)',
      }}
    >
      <div className="lp-container">
        <motion.div
          className="max-w-2xl mb-14"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
        >
          <p className="lp-eyebrow mb-2">Methodology</p>
          <h2 className="lp-h1 mb-4">Bringing Transparency Into Focus.</h2>
          <p className="lp-lead">
            A disciplined three-stage workflow converts opaque public finance documents into
            verifiable constituency intelligence.
          </p>
        </motion.div>

        {/* Interactive Scroll Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Desktop base track line */}
          <div
            className="hidden lg:block absolute top-6 left-0 right-0 h-px"
            style={{ backgroundColor: 'var(--lp-border)' }}
            aria-hidden="true"
          />

          {/* Desktop scroll-driven active fill line */}
          <motion.div
            className="hidden lg:block absolute top-[23px] left-0 right-0 h-[2px] origin-left pointer-events-none"
            style={{
              scaleX: scrollYProgress,
              backgroundColor: 'var(--lp-forest)',
            }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">
            {STEPS.map((step, index) => (
              <TimelineStep key={step.number} step={step} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
