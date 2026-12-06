'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '@/components/ui/Logo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { EASE_INSTITUTIONAL } from './MotionPrimitives';

const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const NAV_LINKS = [
  { label: 'Home', id: 'top', href: '#top' },
  { label: 'About', id: 'about', href: '#about' },
  { label: 'Transparency', id: 'transparency', href: '#transparency' },
  { label: 'Constituencies', id: 'constituencies', href: '#constituencies' },
];

export const LandingNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('top');
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Track sticky scroll state for subtle elevation transition
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy for active navigation state
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Lock body scroll and handle Escape key when mobile menu overlay is open
  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveSection(id);

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b transition-all duration-200"
        style={{
          backgroundColor: scrolled
            ? 'color-mix(in srgb, var(--lp-white) 94%, transparent)'
            : 'color-mix(in srgb, var(--lp-ivory) 92%, transparent)',
          borderColor: 'var(--lp-border)',
          boxShadow: scrolled ? 'var(--lp-shadow-subtle)' : 'none',
        }}
      >
        <div className="lp-container">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Logo />

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="relative py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-forest)] focus-visible:ring-offset-2 rounded-sm group"
                    style={{
                      color: isActive ? 'var(--lp-forest)' : 'var(--lp-text-secondary)',
                    }}
                  >
                    <span className="group-hover:text-[var(--lp-text-primary)] transition-colors duration-150">
                      {item.label}
                    </span>
                    <span
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full transition-transform duration-200 origin-left"
                      style={{
                        backgroundColor: 'var(--lp-forest)',
                        transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                      }}
                    />
                  </a>
                );
              })}
            </nav>

            {/* Desktop Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <Link href="/dashboard" className="lp-btn-primary">
                Dashboard
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeToggle />
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                className="p-2 rounded-md border transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lp-forest)]"
                style={{
                  borderColor: 'var(--lp-border)',
                  color: 'var(--lp-text-primary)',
                  backgroundColor: 'var(--lp-white)',
                }}
              >
                {mobileOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Overlay Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed inset-x-0 top-16 bottom-0 z-30 md:hidden flex flex-col justify-between p-6 border-t overflow-y-auto"
            style={{
              backgroundColor: 'var(--lp-ivory)',
              borderColor: 'var(--lp-border)',
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_INSTITUTIONAL }}
          >
            <nav className="flex flex-col space-y-1.5" aria-label="Mobile Navigation Links">
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className="px-4 py-3 rounded-md text-base font-medium border transition-colors duration-150"
                    style={{
                      backgroundColor: isActive ? 'var(--lp-white)' : 'transparent',
                      borderColor: isActive ? 'var(--lp-border)' : 'transparent',
                      color: isActive ? 'var(--lp-forest)' : 'var(--lp-text-primary)',
                    }}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-4">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="lp-btn-primary w-full py-3 text-center"
                >
                  Explore Dashboard
                </Link>
              </div>
            </nav>

            <p className="text-xs pt-6 border-t" style={{ borderColor: 'var(--lp-border)', color: 'var(--lp-text-muted)' }}>
              Project Nigrani · 16th Lok Sabha MPLADS Transparency Portal
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default LandingNavbar;
