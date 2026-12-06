'use client';

/**
 * DossierNav — sticky horizontal section navigation for constituency detail pages.
 *
 * Becomes sticky after the page header scrolls out of view (~180px).
 * Uses IntersectionObserver scroll-spy to highlight the active section.
 * On mobile: horizontally scrollable pill row.
 * Respects prefers-reduced-motion via useReducedMotion().
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DossierNavItem {
  id: string;
  label: string;
  shortLabel?: string; // used on mobile if set
}

interface DossierNavProps {
  items: DossierNavItem[];
  /** px from viewport top to account for the main layout header. Default 56. */
  topOffset?: number;
}

// ---------------------------------------------------------------------------
// Scroll helper (corrected for sticky header)
// ---------------------------------------------------------------------------

function scrollToSection(id: string, topOffset: number) {
  if (typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - topOffset - 8;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------

const NAV_BAR: import('framer-motion').Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
  exit:   { opacity: 0, y: -6, transition: { duration: 0.18 } },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const DossierNav: React.FC<DossierNavProps> = ({
  items,
  topOffset = 56,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId]   = useState<string>(items[0]?.id ?? '');
  const [visible, setVisible]     = useState(false);
  const observerRef               = useRef<IntersectionObserver | null>(null);
  const scrollContainerRef        = useRef<HTMLDivElement>(null);
  const activeBtnRef              = useRef<HTMLButtonElement | null>(null);

  // ── Scroll-spy via IntersectionObserver ──────────────────────────────────
  const initObserver = useCallback(() => {
    observerRef.current?.disconnect();

    const ids = items.map((i) => i.id);
    const ratioMap = new Map<string, number>(ids.map((id) => [id, 0]));

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => ratioMap.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));

        // Pick first (topmost in DOM) section that is intersecting
        let best: string | null = null;
        for (const id of ids) {
          if ((ratioMap.get(id) ?? 0) > 0) { best = id; break; }
        }
        if (best) setActiveId(best);
      },
      {
        rootMargin: `-${topOffset + 4}px 0px -40% 0px`,
        threshold: [0, 0.1, 0.5],
      },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observerRef.current!.observe(el);
    });
  }, [items, topOffset]);

  useEffect(() => {
    initObserver();
    return () => observerRef.current?.disconnect();
  }, [initObserver]);

  // ── Show nav after 180px scroll ──────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 180;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Auto-scroll active pill horizontally inside container only (no vertical hijack) ──
  useEffect(() => {
    const container = scrollContainerRef.current;
    const btn = activeBtnRef.current;
    if (!container || !btn) return;
    const targetLeft = btn.offsetLeft - container.clientWidth / 2 + btn.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }, [activeId, shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          key="dossier-sticky-nav"
          role="navigation"
          aria-label="Constituency dossier sections"
          variants={shouldReduceMotion ? undefined : NAV_BAR}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={[
            'fixed z-40 print:hidden',
            'top-[53px] left-0 lg:left-56 right-0',
            'bg-[var(--card)]/95 backdrop-blur-md',
            'border-b border-[var(--border)]',
            'shadow-sm',
          ].join(' ')}
        >
          {/* Inner scroll container (mobile-safe) */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              ref={scrollContainerRef}
              className="flex items-center gap-0.5 overflow-x-auto scrollbar-hide py-1.5"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    ref={isActive ? (el) => { activeBtnRef.current = el; } : undefined}
                    onClick={() => scrollToSection(item.id, topOffset)}
                    aria-current={isActive ? 'location' : undefined}
                    aria-label={`Go to ${item.label} section`}
                    className={[
                      'relative flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium',
                      'transition-colors duration-150 outline-none',
                      'focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1',
                      isActive
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background-secondary)]',
                    ].join(' ')}
                  >
                    {/* Sliding underline / bg indicator */}
                    {isActive && (
                      <motion.span
                        layoutId="dossier-nav-indicator"
                        className="absolute inset-0 bg-[var(--accent-light)] rounded-md"
                        transition={shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 400, damping: 35 }}
                        aria-hidden
                      />
                    )}

                    {/* Active dot for a11y (visible without color) */}
                    <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                      {isActive && (
                        <span
                          className="w-1 h-1 rounded-full bg-[var(--accent)] flex-shrink-0"
                          aria-hidden
                        />
                      )}
                      <span className="hidden sm:inline">{item.label}</span>
                      <span className="sm:hidden">{item.shortLabel ?? item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
};

export default DossierNav;
