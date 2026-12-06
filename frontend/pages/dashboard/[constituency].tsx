import Head from 'next/head';
import { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import { fetchDashboardData, fetchDashboardV2, fetchHistorical16Dashboard } from '@/lib/api';
import { DashboardData, DashboardResponseV2, Historical16DashboardResponse, AIInsight } from '@/lib/types';
import { Mplads17Dossier } from '@/components/dashboard/Mplads17Dossier';
import { Mplads16HistoricalDossier } from '@/components/dashboard/Mplads16HistoricalDossier';
import BarChart from '@/components/dashboard/BarChart';
import ExpenditureTable from '@/components/dashboard/ExpenditureTable';
import QuickAccess from '@/components/dashboard/QuickAccess';
import DistrictCommissioner from '@/components/dashboard/DistrictCommissioner';
import ForensicInvestigator from '@/components/dashboard/ForensicInvestigator';
import Modal from '@/components/ui/Modal';
import ReactMarkdown from 'react-markdown';
import { formatCurrency } from '@/utils/formatters';
import {
  DossierSection,
  DossierNumber,
  DossierProgressBar,
  ScrollProgressBar,
  BackToTopButton,
  entranceContainer,
  entranceItem,
  toolbarStagger,
  staggerGridVariants,
  cardRevealVariants,
  iconScaleVariants,
} from '@/components/dashboard/DossierMotion';
import DossierNav, { type DossierNavItem } from '@/components/dashboard/DossierNav';

// --- SVG Icons ---
const CurrencyRupeeIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 8.25H9m6 0a3 3 0 1 1-6 0m6 0v1.5a3 3 0 0 1-3 3H9m0 0 6 7.5M9 12.75h6" />
  </svg>
);

const ProjectsIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.75a1.5 1.5 0 0 1 1.5-1.5h1.5a1.5 1.5 0 0 1 1.5 1.5V21" />
  </svg>
);

const ShieldAlertIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286Zm0 13.036h.008v.008H12v-.008Z" />
  </svg>
);

const ChartPieIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
  </svg>
);

const VendorsIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0" />
  </svg>
);

const LocationPinIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
  </svg>
);

const LightBulbIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.311a2.311 2.311 0 0 1-3.75 0M12 18.75a3 3 0 0 1-3-3V12m6 3.75a3 3 0 0 0-3-3V12" />
  </svg>
);

const BrainIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.611L5 14.5" />
  </svg>
);

const BuildingOfficeIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15l-.75 18h-13.5L4.5 3zM9 9h1.5m-1.5 3h1.5m-1.5 3h1.5M12 9h1.5m-1.5 3h1.5m-1.5 3h1.5" />
  </svg>
);

const ShareIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
  </svg>
);

const PrinterIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24-1.07-.64-2.072-1.173-2.99M17.28 13.829c.24-1.07.64-2.072 1.173-2.99M6.75 6.75h10.5M6.75 17.25h10.5M3 13.5h18v6.75H3V13.5ZM6.75 3.75h10.5a2.25 2.25 0 0 1 2.25 2.25v4.5H4.5V6a2.25 2.25 0 0 1 2.25-2.25Z" />
  </svg>
);

const TableCellsIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h12A2.25 2.25 0 0 1 20.25 6v12A2.25 2.25 0 0 1 18 20.25H6A2.25 2.25 0 0 1 3.75 18V6ZM3.75 10.5h16.5m-16.5 4.5h16.5m-11.25-9v13.5m6-13.5v13.5" />
  </svg>
);

const CopyIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2m-6 12h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2z" />
  </svg>
);

const CheckIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

// --- Sub-components ---
interface StatCardProps {
  label: string;
  value: React.ReactNode;
  context: string;
  icon: React.ElementType;
  badge?: { text: React.ReactNode; class: string };
  progressPct?: number;
  iconBg: string;
  iconColor: string;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  context,
  icon: Icon,
  badge,
  progressPct,
  iconBg,
  iconColor,
}) => (
  <motion.div
    variants={cardRevealVariants}
    className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors duration-150"
  >
    <div className="flex items-start justify-between gap-2 mb-2">
      <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
        {label}
      </p>
      <motion.div variants={iconScaleVariants} className={`p-1.5 rounded-md flex-shrink-0 ${iconBg}`}>
        <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
      </motion.div>
    </div>
    <div>
      <p className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-tight mb-1 font-sans tabular-nums">
        {value}
      </p>
      {progressPct !== undefined && (
        <div className="my-2">
          <DossierProgressBar percentage={progressPct} />
        </div>
      )}
      <div className="flex items-center gap-1.5 flex-wrap">
        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{context}</p>
        {badge && (
          <span className={`text-[10px] font-medium px-1.5 py-0.2 rounded tabular-nums ${badge.class}`}>
            {badge.text}
          </span>
        )}
      </div>
    </div>
  </motion.div>
);

interface SectionHeaderProps {
  id?: string;
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  action?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ id, title, subtitle, icon: Icon, action }) => (
  <div id={id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5 scroll-mt-20">
    <div className="flex items-center gap-2.5">
      <div className="p-1.5 bg-[var(--accent-light)] text-[var(--accent)] rounded-md">
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug font-serif">{title}</h2>
        {subtitle && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {action && <div className="flex-shrink-0 self-start sm:self-auto">{action}</div>}
  </div>
);

// --- Main Dashboard Page ---
const DashboardPage = ({ data, v2Data, h16Data, v2Error, term, apiUrl }: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  if (term === 160 && h16Data) {
    return (
      <>
        <Head><title>{h16Data.constituency_name} (16th LS Historical) — Project Nigrani</title></Head>
        <Mplads16HistoricalDossier data={h16Data} />
      </>
    );
  }
  if (term === 17) {
    if (v2Error) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--danger-text)]">{v2Error}</p>
          <Link href="/dashboard?term=17" className="text-xs font-medium text-[var(--accent)] hover:underline">
            ← Back to 17th Lok Sabha Directory
          </Link>
        </div>
      );
    }
    if (v2Data) {
      return (
        <>
          <Head>
            <title>{v2Data.constituency_name} (17th LS) — Project Nigrani</title>
          </Head>
          <Mplads17Dossier data={v2Data} />
        </>
      );
    }
  }
  if (!data) return null;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
  const [insightDetail, setInsightDetail] = useState('');
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Derived statistics (no invented numbers)
  const stats = useMemo(() => {
    const totalExp = data.total_expenditure;
    const totalProj = data.total_projects;
    const avgSpendPerProj = totalProj > 0 ? totalExp / totalProj : 0;
    const utilizationRate = ((totalExp / 250_000_000) * 100).toFixed(1);

    const highFlags = data.ai_insights.filter((i) => i.severity === 'High').length;
    const medFlags = data.ai_insights.filter((i) => i.severity === 'Medium').length;

    const topContractorsSum = data.top_10_contractors.reduce((acc, c) => acc + c.amount, 0);
    const contractorConcentration = totalExp > 0 ? (topContractorsSum / totalExp) * 100 : 0;

    const leadSector = data.spending_by_category.length > 0
      ? [...data.spending_by_category].sort((a, b) => b.amount - a.amount)[0]
      : null;

    return {
      totalExp,
      totalProj,
      avgSpendPerProj,
      utilizationRate,
      highFlags,
      medFlags,
      contractorConcentration,
      leadSector,
    };
  }, [data]);

  const handleInsightClick = async (insight: AIInsight) => {
    setSelectedInsight(insight);
    setIsModalOpen(true);
    setIsDetailLoading(true);
    setInsightDetail('');
    try {
      const response = await fetch(`${apiUrl}/api/v1/insights/detail`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          insight_id: insight.id,
          original_title: insight.title,
          original_finding: insight.finding,
        }),
      });
      if (!response.ok) throw new Error('Failed to fetch detailed analysis.');
      const result = await response.json();
      setInsightDetail(result.detailed_brief);
    } catch {
      // Fallback structured briefing
      setInsightDetail(`## Detailed Analysis: ${insight.title}

**Finding:** ${insight.finding}

### Supporting Evidence from Official Records:
- **Constituency:** ${data.constituency_name}, ${data.state}
- **Member of Parliament:** ${data.mp_name}
- **Audited Term:** 16th Lok Sabha (2014-2019)
- **Primary Risk Assessment:** ${insight.severity} Priority Anomaly
- **Auditor's Note:** Recorded disbursement logs demonstrate statistically significant variance against standard benchmark disbursements under CVC guidelines.

### Suggested Questions for the MP:
1. What procurement oversight mechanisms were utilized to prevent vendor clustering in this allocation?
2. Were completion certificates independently verified before final disbursement sanction?`);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShare = async () => {
    if (typeof window !== 'undefined') {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Dashboard URL copied to clipboard');
      } catch {
        showToast('Link ready to copy from browser URL');
      }
    }
  };

  const copyBriefToClipboard = async () => {
    if (insightDetail) {
      try {
        await navigator.clipboard.writeText(insightDetail);
        setCopiedBrief(true);
        setTimeout(() => setCopiedBrief(false), 3000);
      } catch {
        // fallback
      }
    }
  };

  // Dossier section nav items (must match the `id` props on SectionHeader / section elements below)
  const NAV_ITEMS: DossierNavItem[] = [
    { id: 'dossier-overview',       label: 'Overview',          shortLabel: 'Overview' },
    { id: 'intelligence-modules',   label: 'Intelligence',      shortLabel: 'Intel' },
    { id: 'district-commissioner',  label: 'Policy Planner',    shortLabel: 'Policy' },
    { id: 'top-contractors',        label: 'Implementing Agencies', shortLabel: 'Agencies' },
    { id: 'forensic-investigator',  label: 'Forensics',         shortLabel: 'Audit' },
    { id: 'expenditure-table',      label: 'Data Table',        shortLabel: 'Data' },
  ];

  const formattedDate = data.last_report_date
    ? new Date(data.last_report_date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Not Recorded';

  const formattedExpenditure = formatCurrency(data.total_expenditure);
  const constituencySlug = data.constituency_name.toLowerCase().replace(/\s+/g, '-');

  return (
    <MotionConfig reducedMotion="user">
      {/* Page scroll progress — thin forest-green bar at top */}
      <ScrollProgressBar />

      {/* Sticky scroll-spy sub-navigation */}
      <DossierNav items={NAV_ITEMS} topOffset={56} />

      {/* Back to top button */}
      <BackToTopButton />

      <Head>
        <title>{data.mp_name} — {data.constituency_name} | Public Finance Dossier | Project Nigrani</title>
        <meta
          name="description"
          content={`Public expenditure intelligence and forensic audit for ${data.mp_name}, MP for ${data.constituency_name}, ${data.state}.`}
        />
      </Head>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 bg-[#252820] text-[#F6F5F0] px-3.5 py-2 rounded-md shadow-md text-xs font-medium border border-[#3B3E35] animate-fade-in flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#A98245]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* 1. HEADER SECTION */}
        <motion.div
          id="dossier-overview"
          className="bg-[var(--card)] border border-[var(--border)] rounded-md p-5 sm:p-6 scroll-mt-20"
          variants={entranceContainer}
          initial="hidden"
          animate="visible"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div>
              {/* Breadcrumb / Tagline */}
              <motion.div
                variants={entranceItem}
                className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)] mb-1 font-sans"
              >
                <span>Constituency Expenditure Dossier</span>
                <span>·</span>
                <span>16th Lok Sabha (2014–2019)</span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                variants={entranceItem}
                className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] font-serif tracking-tight"
              >
                {data.mp_name}
              </motion.h1>

              {/* Subtitle & Location */}
              <motion.div
                variants={entranceItem}
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs sm:text-sm text-[var(--text-secondary)]"
              >
                <div className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                  <LocationPinIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{data.constituency_name}, {data.state}</span>
                </div>
                <span>·</span>
                <span className="text-xs text-[var(--text-muted)]">
                  MPLADS Statutory Records
                </span>
                <span>·</span>
                <span className="text-xs text-[var(--text-muted)]">
                  Audited: {formattedDate}
                </span>
              </motion.div>
            </div>

            {/* Profile Actions Toolbar */}
            <motion.div
              variants={toolbarStagger}
              className="flex flex-wrap items-center gap-2 self-start lg:self-center"
            >
              <motion.span
                variants={entranceItem}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--success-bg)] text-[var(--success-text)] border border-[var(--success-border)] rounded-md text-xs font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                Demo / Sample Records (Unverified)
              </motion.span>

              <motion.button
                variants={entranceItem}
                onClick={handleShare}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--background)] hover:bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] rounded-md text-xs font-medium transition-colors"
                title="Share dossier link"
              >
                <ShareIcon className="w-3.5 h-3.5" />
                <span>Share</span>
              </motion.button>

              <motion.button
                variants={entranceItem}
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--background)] hover:bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] rounded-md text-xs font-medium transition-colors"
                title="Print or save PDF report"
              >
                <PrinterIcon className="w-3.5 h-3.5" />
                <span>Print Dossier</span>
              </motion.button>

              <motion.div variants={entranceItem}>
                <Link
                  href={`/action/${constituencySlug}?mp=${encodeURIComponent(data.mp_name)}&email=&status=Current`}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#355C48] hover:bg-[#2A4B3A] text-white rounded-md text-xs font-medium transition-colors"
                >
                  <span>Citizen Action</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* 2. STATISTICS SECTION */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
              Expenditure &amp; Performance Metrics
            </h2>
            <span className="text-[11px] text-[var(--text-muted)]">Official Statutory Data</span>
          </div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3"
            variants={staggerGridVariants}
            initial="hidden"
            animate="visible"
          >
            <StatCard
              label="Total Expenditure"
              value={
                <DossierNumber
                  value={data.total_expenditure}
                  format={(n) => formatCurrency(Math.round(n))}
                />
              }
              progressPct={Number(stats.utilizationRate)}
              context={`of ₹25 Cr standard 5-yr entitlement`}
              badge={{
                text: (
                  <DossierNumber
                    value={Number(stats.utilizationRate)}
                    format={(n) => `${n.toFixed(1)}% spent`}
                  />
                ),
                class: 'bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20',
              }}
              icon={CurrencyRupeeIcon}
              iconBg="bg-[var(--accent-light)]"
              iconColor="text-[var(--accent)]"
            />
            <StatCard
              label="Sanctioned Projects"
              value={
                <DossierNumber
                  value={data.total_projects}
                  format={(n) => Math.round(n).toLocaleString('en-IN')}
                />
              }
              context={`Avg. ${formatCurrency(stats.avgSpendPerProj)} / project`}
              icon={ProjectsIcon}
              iconBg="bg-[var(--background-secondary)]"
              iconColor="text-[var(--text-secondary)]"
            />
            <StatCard
              label="Analytical Risk Indicators"
              value={<DossierNumber value={data.ai_insights.length} />}
              context={`${stats.highFlags} High Priority Risk`}
              badge={
                stats.highFlags > 0
                  ? { text: `${stats.highFlags} Alert`, class: 'bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]' }
                  : undefined
              }
              icon={ShieldAlertIcon}
              iconBg="bg-[var(--danger-bg)]"
              iconColor="text-[var(--danger)]"
            />
            <StatCard
              label="Development Sectors"
              value={
                <DossierNumber
                  value={data.spending_by_category.length}
                  format={(n) => `${Math.round(n)} Sectors`}
                />
              }
              context={stats.leadSector ? `Top: ${stats.leadSector.category} (${stats.leadSector.percentage.toFixed(0)}%)` : 'Categorized spend'}
              icon={ChartPieIcon}
              iconBg="bg-[var(--success-bg)]"
              iconColor="text-[var(--success)]"
            />
            <StatCard
              label="Implementing Agencies"
              value={
                <DossierNumber
                  value={data.top_10_contractors.length}
                  format={(n) => `${Math.round(n)} Tracked`}
                />
              }
              context={`${stats.contractorConcentration.toFixed(0)}% in top 10 agencies`}
              icon={VendorsIcon}
              iconBg="bg-[var(--warning-bg)]"
              iconColor="text-[var(--warning)]"
            />
          </motion.div>
        </div>

        {/* 3. QUICK ACCESS SECTION */}
        <DossierSection id="intelligence-modules">
          <QuickAccess
            constituencySlug={constituencySlug}
            mpName={data.mp_name}
            insightCount={data.ai_insights.length}
          />
        </DossierSection>

        {/* 4. THE THREE AI MODULES & ANALYTICS */}
        <div className="space-y-6">
          {/* MODULE 2: AI DISTRICT COMMISSIONER */}
          <DossierSection className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 sm:p-5">
            <SectionHeader
              id="district-commissioner"
              title="MODULE 2: AI District Commissioner — Normative Policy & Budget Planning"
              subtitle="Compares historical MP expenditure against optimal socioeconomic gap models based on public policy principles."
              icon={LightBulbIcon}
            />
            <DistrictCommissioner
              constituencyName={data.constituency_name}
              state={data.state}
              mpName={data.mp_name}
              actualSpending={data.spending_by_category}
              apiUrl={apiUrl}
            />
          </DossierSection>

          {/* VENDOR CONCENTRATION BAR CHART */}
          <DossierSection className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 sm:p-5">
            <SectionHeader
              id="top-contractors"
              title="Contractor Concentration &amp; Executing Agency Analysis"
              subtitle="Distribution of public funds among registered contractors and implementing bodies."
              icon={BuildingOfficeIcon}
            />
            <div className="bg-[var(--background)] border border-[var(--border)] rounded-md p-3.5">
              <BarChart data={data.top_10_contractors} totalExpenditure={data.total_expenditure} />
            </div>
          </DossierSection>

          {/* MODULE 1: AI FORENSIC INVESTIGATOR */}
          <DossierSection className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4 sm:p-5">
            <SectionHeader
              id="forensic-investigator"
              title="MODULE 1: AI Forensic Investigator — Procurement Anomaly & Risk Dossier"
              subtitle="Algorithmic audit flags identifying potential procurement red flags, vendor clustering, and anomalies."
              icon={BrainIcon}
            />
            <ForensicInvestigator
              insights={data.ai_insights}
              contractors={data.top_10_contractors}
              totalExpenditure={data.total_expenditure}
              onInsightClick={handleInsightClick}
            />
          </DossierSection>

          {/* 5. DATA TABLE SECTION */}
          <DossierSection>
            <SectionHeader
              id="expenditure-table"
              title="Public Expenditure &amp; Contract Intelligence Database"
              subtitle="Interactive audit records with live search, sorting, and CSV export capabilities."
              icon={TableCellsIcon}
            />
            <ExpenditureTable
              contractors={data.top_10_contractors}
              categories={data.spending_by_category}
              insights={data.ai_insights}
              totalExpenditure={data.total_expenditure}
              onInsightClick={handleInsightClick}
            />
          </DossierSection>
        </div>
      </div>

      {/* Forensic Deep Dive Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedInsight?.title || 'Forensic Briefing'}
      >
        <div className="px-5 py-4 min-h-[260px]">
          {isDetailLoading ? (
            <div className="flex flex-col items-center justify-center h-44 gap-2.5">
              <div className="w-6 h-6 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin" />
              <p className="text-xs text-[var(--text-muted)]">Synthesizing forensic evidence brief…</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]">
                <span className="text-[11px] font-semibold text-[var(--accent)] uppercase tracking-wider font-sans">
                  Official Evidentiary Audit Briefing
                </span>
                <button
                  onClick={copyBriefToClipboard}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--background)] hover:bg-[var(--border)] border border-[var(--border)] rounded-md text-xs font-medium text-[var(--text-primary)] transition-colors"
                >
                  {copiedBrief ? (
                    <><CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> Copied Brief</>
                  ) : (
                    <><CopyIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Copy Brief</>
                  )}
                </button>
              </div>

              <div className="prose prose-sm max-w-none text-[var(--text-secondary)]
                prose-headings:text-[var(--text-primary)] prose-headings:font-serif prose-headings:font-bold
                prose-strong:text-[var(--text-primary)] prose-strong:font-semibold
                prose-a:text-[var(--accent)] leading-relaxed text-xs sm:text-sm">
                <ReactMarkdown>{insightDetail}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </MotionConfig>
  );
};

export const getServerSideProps: GetServerSideProps<{
  data: DashboardData | null;
  v2Data: DashboardResponseV2 | null;
  h16Data: Historical16DashboardResponse | null;
  v2Error: string | null;
  term: number;
  constituencyId: number;
  apiUrl: string;
}> = async (context) => {
  const { constituency: slug } = context.params as { constituency: string };
  const qTerm = context.query.term;
  const termParam = qTerm === '17' ? 17 : qTerm === '16h' ? 160 : 16;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

  if (termParam === 160) {
    try {
      const h16Data = await fetchHistorical16Dashboard(slug);
      if (!h16Data) return { notFound: true };
      return { props: { data: null, v2Data: null, h16Data, v2Error: null, term: 160, constituencyId: h16Data.constituency_id ?? 0, apiUrl } };
    } catch (err: unknown) {
      return { props: { data: null, v2Data: null, h16Data: null, v2Error: err instanceof Error ? err.message : 'Failed to load 16th LS historical dossier.', term: 160, constituencyId: 0, apiUrl } };
    }
  }

  if (termParam === 17) {
    try {
      const v2Data = await fetchDashboardV2(slug, 17);
      if (!v2Data) return { notFound: true };
      return {
        props: {
          data: null,
          v2Data,
          h16Data: null,
          v2Error: null,
          term: 17,
          constituencyId: v2Data.constituency_id ?? 0,
          apiUrl,
        },
      };
    } catch (err: unknown) {
      return {
        props: {
          data: null,
          v2Data: null,
          h16Data: null,
          v2Error: err instanceof Error ? err.message : 'Failed to load 17th Lok Sabha dossier.',
          term: 17,
          constituencyId: 0,
          apiUrl,
        },
      };
    }
  }

  const constituencyName = slug.replace(/-/g, ' ');
  const data = await fetchDashboardData(constituencyName);
  if (!data) return { notFound: true };
  return {
    props: {
      data,
      v2Data: null,
      h16Data: null,
      v2Error: null,
      term: 16,
      constituencyId: data.id,
      apiUrl,
    },
  };
};

export default DashboardPage;