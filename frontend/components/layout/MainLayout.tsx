'use client';

import React, { ReactNode, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import ThemeToggle from '@/components/ui/ThemeToggle';
import BackButton from '@/components/ui/BackButton';

// --- Icons ---
const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const ChartBarIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

const ScaleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52v12.247c0 1.25-.972 2.29-2.217 2.378a48.874 48.874 0 0 1-4.033.125m-6.75-14.72c-.99.198-1.99.373-3 .52m3-.52v12.247c0 1.25.972 2.29 2.217 2.378a48.874 48.874 0 0 0 4.033.125m0 0v-7.5"/>
  </svg>
);

const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const ShieldIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2L3 7v6c0 5.25 3.8 10.1 9 11.3C17.2 23.1 21 18.25 21 13V7L12 2z"/>
  </svg>
);

const ChevronRight = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
);

// --- Sidebar Nav Item ---
interface NavItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
}

const SidebarNavItem: React.FC<NavItemProps> = ({ href, icon: Icon, label, active }) => (
  <Link
    href={href}
    className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-all duration-150 ${
      active
        ? 'bg-[var(--accent-light)] text-[var(--accent-dark)] font-semibold border border-[var(--border)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background)]'
    }`}
  >
    <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
    <span className="truncate">{label}</span>
  </Link>
);

// --- Main Layout ---
const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isHome = router.pathname === '/dashboard';
  const isDashboard = router.pathname.startsWith('/dashboard/');
  const isAction = router.pathname.startsWith('/action/');

  const constituencySlug = router.query.constituency as string | undefined;
  const constituencyName = constituencySlug
    ? constituencySlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : '';

  // Close mobile sidebar on route change & handle body scroll lock
  useEffect(() => {
    setSidebarOpen(false);
  }, [router.asPath]);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  // Sidebar content shared between desktop + mobile
  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[var(--card)] border-r border-[var(--border)] select-none">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5 px-5 py-4 border-b border-[var(--border)] group">
        <div className="w-7 h-7 rounded-md bg-[#355C48] text-white flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-105">
          <ShieldIcon className="w-3.5 h-3.5 text-[#F6F5F0]" />
        </div>
        <div>
          <p className="text-[var(--text-primary)] font-bold text-sm leading-tight tracking-tight font-serif">
            Project <span className="text-[#355C48] dark:text-[#4A7A61]">Nigrani</span>
          </p>
          <p className="text-[var(--text-muted)] text-[10px] font-medium uppercase tracking-wider">Public Finance Portal</p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-[var(--text-muted)] text-[10px] font-semibold uppercase tracking-widest px-3 mb-2">
          Directory
        </p>
        <SidebarNavItem
          href="/dashboard"
          icon={HomeIcon}
          label="All Constituencies"
          active={isHome}
        />

        {constituencySlug && (
          <>
            <div className="pt-4 pb-1">
              <p className="text-[var(--text-muted)] text-[10px] font-semibold uppercase tracking-widest px-3 mb-2">
                Active Dossier
              </p>
            </div>
            <SidebarNavItem
              href={`/dashboard/${constituencySlug}`}
              icon={ChartBarIcon}
              label={constituencyName || 'Expenditure Dossier'}
              active={isDashboard}
            />
            <SidebarNavItem
              href={`/action/${constituencySlug}?mp=${encodeURIComponent(
                (router.query.mp as string) || 'Member of Parliament'
              )}&status=Current`}
              icon={ScaleIcon}
              label="Action Workspace"
              active={isAction}
            />
          </>
        )}
      </nav>

      {/* Data note */}
      <div className="px-4 py-3.5 border-t border-[var(--border)] bg-[var(--background)]">
        <p className="text-[var(--text-muted)] text-[11px] leading-relaxed">
          16th Lok Sabha Records<br />
          <span className="text-[var(--text-secondary)] font-medium">2014 – 2019</span>
        </p>
      </div>
    </div>
  );

  // Breadcrumb label
  let breadcrumbLabel = 'All Constituencies';
  if (isDashboard && constituencyName) breadcrumbLabel = constituencyName;
  else if (isAction && constituencyName) breadcrumbLabel = `Action Hub · ${constituencyName}`;

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* Desktop Sidebar — fixed */}
      <div className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-56 lg:z-50">
        <SidebarContent />
      </div>

      {/* Mobile / Tablet Sidebar Overlay Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#252820]/40 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <div className="fixed inset-y-0 left-0 w-64 max-w-[80vw] z-10 shadow-xl flex flex-col">
            <SidebarContent />
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] active:scale-95 transition-all min-w-[32px] min-h-[32px] flex items-center justify-center"
              aria-label="Close navigation"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-col flex-1 lg:ml-56 min-h-screen min-w-0">
        {/* Sticky top header */}
        <header className="sticky top-0 z-30 bg-[var(--card)]/95 backdrop-blur-md border-b border-[var(--border)]">
          <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 h-13">
            {/* Mobile / Tablet menu toggle button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 -ml-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background)] active:scale-95 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="w-4 h-4" />
            </button>

            {/* Back Button (on constituency dossier & action routes) */}
            {!isHome && <BackButton />}

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0 flex-1 overflow-hidden" aria-label="Breadcrumb">
              {!isHome && (
                <>
                  <Link
                    href="/dashboard"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap font-medium"
                  >
                    Constituencies
                  </Link>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0" />
                </>
              )}
              <span className="text-[var(--text-primary)] font-semibold truncate">
                {breadcrumbLabel}
              </span>
            </nav>

            {/* Right actions: ThemeToggle */}
            <div className="flex items-center gap-1 ml-auto flex-shrink-0">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-w-0">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[var(--border)] px-4 sm:px-6 lg:px-8 py-4 bg-[var(--card)]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <p className="text-xs text-[var(--text-muted)]">
              Project Nigrani · Public Finance &amp; Parliamentary Expenditure Intelligence.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Official statutory data under MPLADS guidelines &amp; RTI Act, 2005.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;