import Head from 'next/head';
import { useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { fetchConstituencies, Constituency } from '@/lib/api';
import LandingNavbar from '@/components/landing/LandingNavbar';
import HeroSection from '@/components/landing/HeroSection';
import StatsSection from '@/components/landing/StatsSection';
import AboutSection from '@/components/landing/AboutSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import ExploreConstituenciesSection from '@/components/landing/ExploreConstituenciesSection';
import FinalCtaSection from '@/components/landing/FinalCtaSection';
import LandingFooter from '@/components/landing/LandingFooter';
import { ScrollProgressBar } from '@/components/landing/MotionPrimitives';

interface LandingPageProps {
  initialConstituencies: Constituency[];
  fetchError: string | null;
}

export default function LandingPage({ initialConstituencies, fetchError }: LandingPageProps) {
  const stats = useMemo(() => {
    const total = initialConstituencies.length;
    const current = initialConstituencies.filter((c) => c.transparency_status === 'Current').length;
    const outdated = initialConstituencies.filter((c) => c.transparency_status === 'Outdated').length;
    const missing = initialConstituencies.filter((c) => c.transparency_status === 'Missing').length;
    return { total, current, outdated, missing };
  }, [initialConstituencies]);

  return (
    <MotionConfig reducedMotion="user">
      <Head>
        <title>Project Nigrani — Public Money. Parliamentary Accountability.</title>
        <meta
          name="description"
          content="An independent transparency initiative bringing MPLADS expenditure records into a structured, accessible platform to help citizens explore parliamentary fund utilisation."
        />
      </Head>

      <ScrollProgressBar />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 lp-btn-primary"
      >
        Skip to main content
      </a>

      <div
        className="min-h-screen flex flex-col overflow-x-hidden"
        style={{ backgroundColor: 'var(--lp-ivory)', color: 'var(--lp-text-primary)' }}
      >
        <LandingNavbar />

        <main id="main-content" className="flex-1">
          <HeroSection
            totalConstituencies={stats.total}
            currentCount={stats.current}
            actionRequiredCount={stats.outdated + stats.missing}
          />

          <StatsSection
            total={stats.total}
            current={stats.current}
            outdated={stats.outdated}
            missing={stats.missing}
            error={fetchError}
          />

          <AboutSection />

          <HowItWorksSection />

          <ExploreConstituenciesSection
            constituencies={initialConstituencies}
            error={fetchError}
          />

          <FinalCtaSection />
        </main>

        <LandingFooter />
      </div>
    </MotionConfig>
  );
}

export async function getStaticProps() {
  try {
    const initialConstituencies = await fetchConstituencies();
    return {
      props: {
        initialConstituencies,
        fetchError: null,
      },
      revalidate: 60,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load constituency records.';
    return {
      props: {
        initialConstituencies: [],
        fetchError: message,
      },
      revalidate: 30,
    };
  }
}
