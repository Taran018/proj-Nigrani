'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView, useReducedMotion, type Variants } from 'framer-motion';

export const DOSSIER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Reveal once when entering viewport to prevent flickering or restarting on scroll-up / jump-nav
export const DOSSIER_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;

export const entranceContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.03,
    },
  },
};

export const entranceItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: DOSSIER_EASE },
  },
};

export const toolbarStagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.14,
    },
  },
};

export const staggerGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

export const cardRevealVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: DOSSIER_EASE },
  },
};

export const iconScaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, delay: 0.08, ease: DOSSIER_EASE },
  },
};

export const sectionRevealVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: DOSSIER_EASE },
  },
};

export const findingListVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

export const findingItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: DOSSIER_EASE },
  },
};

export const badgeFadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, delay: 0.12, ease: DOSSIER_EASE },
  },
};

// ---------------------------------------------------------------------------
// DossierSection — viewport-triggered section reveal wrapper
// ---------------------------------------------------------------------------

interface DossierSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * Reusable viewport-triggered section reveal wrapper.
 * Animates only opacity & translateY to avoid layout shifts and preserve Recharts sizing.
 */
export const DossierSection: React.FC<DossierSectionProps> = ({ children, className, id }) => (
  <motion.div
    id={id}
    className={id ? `scroll-mt-24 ${className ?? ''}` : className}
    variants={sectionRevealVariants}
    initial="hidden"
    whileInView="visible"
    viewport={DOSSIER_VIEWPORT}
  >
    {children}
  </motion.div>
);

// ---------------------------------------------------------------------------
// DossierNumber — viewport-triggered count-up
// ---------------------------------------------------------------------------

interface DossierNumberProps {
  value: number;
  format?: (n: number) => string;
  duration?: number;
}

/**
 * Viewport-triggered number counter that formats with the caller's formatter
 * (e.g. Indian currency or decimal percentages), runs once, and handles 0/NaN safely.
 */
export const DossierNumber: React.FC<DossierNumberProps> = ({
  value,
  format = (n) => String(Math.round(n)),
  duration = 0.95,
}) => {
  const safeValue = Number.isFinite(value) ? value : 0;
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(
    shouldReduceMotion || safeValue === 0 ? safeValue : 0,
  );
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion || safeValue === 0) {
      setDisplayValue(safeValue);
      return;
    }

    if (isInView && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const controls = animate(0, safeValue, {
        duration,
        ease: DOSSIER_EASE,
        onUpdate: (latest) => setDisplayValue(latest),
        onComplete: () => setDisplayValue(safeValue),
      });
      return () => controls.stop();
    }
  }, [isInView, safeValue, duration, shouldReduceMotion]);

  useEffect(() => {
    if (hasAnimatedRef.current || shouldReduceMotion) {
      setDisplayValue(safeValue);
    }
  }, [safeValue, shouldReduceMotion]);

  return <span ref={ref}>{format(displayValue)}</span>;
};

// ---------------------------------------------------------------------------
// DossierProgressBar — animated left-to-right progress bar
// ---------------------------------------------------------------------------

interface DossierProgressBarProps {
  percentage: number;
  barClassName?: string;
  trackClassName?: string;
}

/**
 * Smooth left-to-right animated progress bar (runs once on viewport entry).
 */
export const DossierProgressBar: React.FC<DossierProgressBarProps> = ({
  percentage,
  barClassName = 'bg-[#355C48]',
  trackClassName = 'bg-[var(--border)]',
}) => {
  const clamped = Number.isFinite(percentage) ? Math.max(0, Math.min(100, percentage)) : 0;
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  // Observe the outer track (never scaleX(0)) so IntersectionObserver always has non-zero bounding rect
  const isInView = useInView(trackRef, { once: true, amount: 'some' });

  return (
    <div ref={trackRef} className={`w-full h-1.5 rounded-full overflow-hidden ${trackClassName}`}>
      <motion.div
        className={`h-full w-full rounded-full origin-left ${barClassName}`}
        initial={{ scaleX: shouldReduceMotion ? clamped / 100 : 0 }}
        animate={{ scaleX: shouldReduceMotion || isInView ? clamped / 100 : 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.85, ease: DOSSIER_EASE }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// ScrollProgressBar — thin 3px forest-green bar at top of viewport
// ---------------------------------------------------------------------------

/**
 * Fixed 3px horizontal scroll progress bar at the very top of the viewport.
 * Uses passive scroll + resize listeners with requestAnimationFrame to update
 * scaleX directly on the DOM node (zero React re-renders).
 */
export const ScrollProgressBar: React.FC = () => {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = document.documentElement;
      const scrollTop = window.scrollY || el.scrollTop || 0;
      const maxScroll = el.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 w-full h-[3px] bg-[var(--border)] pointer-events-none print:hidden"
      style={{ zIndex: 99999 }}
      aria-hidden="true"
    >
      <div
        ref={fillRef}
        className="h-full w-full bg-[#315D49] origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// BackToTopButton — floating button that appears after 300px scroll
// ---------------------------------------------------------------------------

/**
 * Smooth fade+scale entrance. Clicking scrolls to top.
 * Respects prefers-reduced-motion and hides from keyboard focus when invisible.
 */
export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 300;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'instant' : 'smooth' });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={[
        'fixed bottom-6 right-5 sm:right-6 z-40 print:hidden',
        'w-10 h-10 rounded-full',
        'bg-[#315D49] text-[#F6F5F0] shadow-md border border-[#274B3B]',
        'flex items-center justify-center',
        'hover:bg-[#274B3B] active:scale-95',
        'transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315D49] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]',
      ].join(' ')}
      initial={false}
      animate={
        shouldReduceMotion
          ? { opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }
          : { opacity: visible ? 1 : 0, scale: visible ? 1 : 0.8, pointerEvents: visible ? 'auto' : 'none' }
      }
      transition={{ duration: 0.2, ease: DOSSIER_EASE }}
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      whileTap={{ scale: 0.92 }}
    >
      {/* Chevron up */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2.5}
        stroke="currentColor"
        aria-hidden
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
      </svg>
    </motion.button>
  );
};
