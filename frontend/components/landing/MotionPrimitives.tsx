'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useInView,
  useReducedMotion,
  animate,
  type Variants,
} from 'framer-motion';

// Institutional ease-out curve: authoritative, smooth, zero bounce
export const EASE_INSTITUTIONAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Intentional viewport config: allows reverse/re-entry animations when scrolling up/down
// Low amount (0.12) ensures tall sections on 360px/390px mobile trigger reliably
export const VIEWPORT_CONFIG = {
  once: false,
  amount: 0.12,
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_INSTITUTIONAL },
  },
};

export const slideLeftVariants: Variants = {
  hidden: { opacity: 0, x: -22 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: EASE_INSTITUTIONAL },
  },
};

export const slideRightVariants: Variants = {
  hidden: { opacity: 0, x: 22 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: EASE_INSTITUTIONAL },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

/**
 * Thin top-of-viewport scroll progress indicator.
 * Uses GPU-composited scaleX with pointer-events-none.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none origin-left"
      style={{
        scaleX: smoothProgress,
        backgroundColor: 'var(--lp-forest)',
      }}
    />
  );
};

/**
 * Animated integer counter: counts from 0 to `value` once when entering viewport.
 * Respects prefers-reduced-motion and guarantees exact final backend value.
 */
export const AnimatedCounter: React.FC<{ value: number; duration?: number }> = ({
  value,
  duration = 1.1,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(shouldReduceMotion ? value : 0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }

    if (isInView && !hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      const controls = animate(0, value, {
        duration,
        ease: EASE_INSTITUTIONAL,
        onUpdate: (latest) => setDisplayValue(Math.round(latest)),
        onComplete: () => setDisplayValue(value),
      });
      return () => controls.stop();
    }
  }, [isInView, value, duration, shouldReduceMotion]);

  // Keep in sync if value changes after initial animation
  useEffect(() => {
    if (hasAnimatedRef.current || shouldReduceMotion) {
      setDisplayValue(value);
    }
  }, [value, shouldReduceMotion]);

  return <span ref={ref}>{displayValue}</span>;
};
