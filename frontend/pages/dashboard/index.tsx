import Head from 'next/head';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { fetchConstituencies, fetchConstituenciesV2, fetchHistorical16Constituencies, Constituency, ConstituencySummaryV2, Historical16ConstituencySummary } from '../../lib/api';
import ConstituencyTable from '../../components/dashboard/ConstituencyTable';
import { Mplads17Directory } from '../../components/dashboard/Mplads17Directory';
import { Mplads16HistoricalDirectory } from '../../components/dashboard/Mplads16HistoricalDirectory';
import { PageSpinner } from '../../components/ui/PageSpinner';

// --- Icons ---
const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
  </svg>
);

const ClearIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// --- Compact KPI Cell ---
interface StatCellProps {
  label: string;
  value: number;
  accentClass: string;
  description: string;
}

const StatCell = ({ label, value, accentClass, description }: StatCellProps) => (
  <div className="bg-[var(--card)] px-4 py-3.5 flex flex-col justify-between">
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <p className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider truncate">
        {label}
      </p>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${accentClass}`} aria-hidden="true" />
    </div>
    <p className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-sans tabular-nums leading-tight">
      {value}
    </p>
    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">{description}</p>
  </div>
);

// --- Segmented Filter Button ---
type StatusFilter = 'All' | 'Current' | 'Outdated' | 'Missing';

const FilterSegment = ({
  label,
  count,
  active,
  onClick,
}: {
  label: StatusFilter;
  count: number;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
      active
        ? 'bg-[#355C48] text-white'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`}
  >
    <span>{label}</span>
    <span
      className={`text-[10px] font-mono font-medium px-1.5 py-0.2 rounded tabular-nums ${
        active
          ? 'bg-white/20 text-white'
          : 'bg-[var(--background)] text-[var(--text-muted)] border border-[var(--border)]'
      }`}
    >
      {count}
    </span>
  </button>
);

// --- Dashboard Directory Page ---
interface DashboardDirectoryProps {
  initialConstituencies: Constituency[];
  fetchError?: string | null;
}

export default function DashboardDirectory({
  initialConstituencies,
  fetchError = null,
}: DashboardDirectoryProps) {
  const router = useRouter();
  const [constituencies] = useState<Constituency[]>(initialConstituencies);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [selectedTerm, setSelectedTerm] = useState<'16' | '16h' | '17'>('16');
  const [v2Data, setV2Data] = useState<ConstituencySummaryV2[]>([]);
  const [v2Loading, setV2Loading] = useState(false);
  const [v2Error, setV2Error] = useState<string | null>(null);
  const [v2Fetched, setV2Fetched] = useState(false);
  const [h16Data, setH16Data] = useState<Historical16ConstituencySummary[]>([]);
  const [h16Loading, setH16Loading] = useState(false);
  const [h16Error, setH16Error] = useState<string | null>(null);
  const [h16Fetched, setH16Fetched] = useState(false);

  const loadV2 = useCallback(async () => {
    setV2Loading(true);
    setV2Error(null);
    setV2Fetched(true);
    try {
      const rows = await fetchConstituenciesV2(17);
      setV2Data(rows);
    } catch (err: unknown) {
      setV2Error(err instanceof Error ? err.message : 'Failed to load 17th Lok Sabha data.');
    } finally {
      setV2Loading(false);
    }
  }, []);

  const loadH16 = useCallback(async () => {
    setH16Loading(true);
    setH16Error(null);
    setH16Fetched(true);
    try {
      const rows = await fetchHistorical16Constituencies();
      setH16Data(rows);
    } catch (err: unknown) {
      setH16Error(err instanceof Error ? err.message : 'Failed to load 16th LS historical data.');
    } finally {
      setH16Loading(false);
    }
  }, []);

  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.term === '17') {
      setSelectedTerm('17');
      if (!v2Fetched) loadV2();
    } else if (router.query.term === '16h') {
      setSelectedTerm('16h');
      if (!h16Fetched) loadH16();
    } else {
      setSelectedTerm('16');
    }
  }, [router.isReady, router.query.term, v2Fetched, h16Fetched, loadV2, loadH16]);

  const handleTermChange = (term: '16' | '16h' | '17') => {
    setSelectedTerm(term);
    router.replace(term === '16' ? '/dashboard' : `/dashboard?term=${term}`, undefined, { shallow: true });
    if (term === '17' && !v2Fetched) loadV2();
    if (term === '16h' && !h16Fetched) loadH16();
  };

  const stats = useMemo(() => {
    const total = constituencies.length;
    const current = constituencies.filter((c) => c.transparency_status === 'Current').length;
    const outdated = constituencies.filter((c) => c.transparency_status === 'Outdated').length;
    const missing = constituencies.filter((c) => c.transparency_status === 'Missing').length;
    return { total, current, outdated, missing };
  }, [constituencies]);

  const filteredConstituencies = useMemo(() => {
    let filtered = constituencies;
    const trimmed = searchTerm.trim().toLowerCase();
    if (trimmed) {
      filtered = filtered.filter(
        (c) =>
          c.constituency_name.toLowerCase().includes(trimmed) ||
          c.mp_name.toLowerCase().includes(trimmed) ||
          c.state.toLowerCase().includes(trimmed),
      );
    }
    if (statusFilter !== 'All') {
      filtered = filtered.filter((c) => c.transparency_status === statusFilter);
    }
    return filtered;
  }, [searchTerm, statusFilter, constituencies]);

  if (!constituencies) return <PageSpinner />;

  const hasActiveQuery = searchTerm.trim().length > 0 || statusFilter !== 'All';

  return (
    <>
      <Head>
        <title>Constituency Directory — Project Nigrani</title>
        <meta
          name="description"
          content="Monitor and explore parliamentary expenditure records across constituencies under MPLADS."
        />
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* 1. Page Heading & Term Selector */}
        <header className="mb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)] mb-1 font-sans">
              {selectedTerm === '17'
                ? 'Karnataka · 17th Lok Sabha (Partial: Jun 2023 – Mar 2024)'
                : 'National Overview · 16th Lok Sabha (2014–2019 Demo)'}
            </p>
            <h1 className="text-2xl sm:text-[1.75rem] font-bold text-[var(--text-primary)] font-serif tracking-tight leading-snug">
              Constituency Directory
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
              Monitor and explore parliamentary expenditure records across constituencies.
            </p>
          </div>

          <div
            role="group"
            aria-label="Select Lok Sabha term"
            className="inline-flex items-center gap-1 p-1 bg-[var(--card)] border border-[var(--border)] rounded-md self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => handleTermChange('16')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                selectedTerm === '16'
                  ? 'bg-[#355C48] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              16th LS (Demo)
            </button>
            <button
              type="button"
              onClick={() => handleTermChange('16h')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                selectedTerm === '16h'
                  ? 'bg-[#355C48] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              16th LS (Historical)
            </button>
            <button
              type="button"
              onClick={() => handleTermChange('17')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                selectedTerm === '17'
                  ? 'bg-[#355C48] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              17th LS (MPLADS)
            </button>
          </div>
        </header>

        {selectedTerm === '16h' ? (
          <div className="space-y-4">
            <div className="relative w-full md:max-w-sm">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
              <input
                type="text"
                aria-label="Search 16th Lok Sabha historical constituencies"
                placeholder="Search by constituency or 16th LS MP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-2 sm:py-1.5 text-xs sm:text-sm bg-[var(--card)] border border-[var(--border)] rounded-md text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <Mplads16HistoricalDirectory
              data={h16Data}
              loading={h16Loading}
              error={h16Error}
              searchTerm={searchTerm}
              onRetry={loadH16}
            />
          </div>
        ) : selectedTerm === '17' ? (
          <div className="space-y-4">
            <div className="relative w-full md:max-w-sm">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
              <input
                type="text"
                aria-label="Search 17th Lok Sabha constituencies"
                placeholder="Search by constituency or 17th LS MP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-2 sm:py-1.5 text-xs sm:text-sm bg-[var(--card)] border border-[var(--border)] rounded-md text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <Mplads17Directory
              data={v2Data}
              loading={v2Loading}
              error={v2Error}
              searchTerm={searchTerm}
              onRetry={loadV2}
            />
          </div>
        ) : (
          <>

        {/* 2. Compact Hairline Statistics Strip */}
        <section aria-label="Transparency summary statistics" className="mb-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border)] border border-[var(--border)] rounded-md overflow-hidden">
            <StatCell
              label="Total Constituencies"
              value={stats.total}
              accentClass="bg-[var(--accent-secondary)]"
              description="Seats tracked in registry"
            />
            <StatCell
              label="Up to Date"
              value={stats.current}
              accentClass="bg-[var(--success)]"
              description="Demo registry records (16th LS)"
            />
            <StatCell
              label="Outdated"
              value={stats.outdated}
              accentClass="bg-[var(--warning)]"
              description="Reports require updating"
            />
            <StatCell
              label="Missing"
              value={stats.missing}
              accentClass="bg-[var(--danger)]"
              description="Pending public disclosure"
            />
          </div>
        </section>

        {/* 3. Search & Segmented Filters (Minimal, No Extra Outer Card) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3.5">
          <div className="relative w-full md:max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              aria-label="Search constituencies"
              placeholder="Search by constituency, MP name or state..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-8 py-2 sm:py-1.5 text-xs sm:text-sm bg-[var(--card)] border border-[var(--border)] rounded-md text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors duration-150"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                aria-label="Clear search"
              >
                <ClearIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter constituencies by report status"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--card)] border border-[var(--border)] rounded-md w-full md:w-auto"
          >
            <FilterSegment label="All" count={stats.total} active={statusFilter === 'All'} onClick={() => setStatusFilter('All')} />
            <FilterSegment label="Current" count={stats.current} active={statusFilter === 'Current'} onClick={() => setStatusFilter('Current')} />
            <FilterSegment label="Outdated" count={stats.outdated} active={statusFilter === 'Outdated'} onClick={() => setStatusFilter('Outdated')} />
            <FilterSegment label="Missing" count={stats.missing} active={statusFilter === 'Missing'} onClick={() => setStatusFilter('Missing')} />
          </div>
        </div>

        {/* 4. Result Count */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <p className="text-xs text-[var(--text-secondary)]">
            Showing{' '}
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {filteredConstituencies.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[var(--text-primary)] tabular-nums">
              {constituencies.length}
            </span>{' '}
            constituencies
            {searchTerm.trim() && (
              <span>
                {' '}
                matching{' '}
                <span className="font-semibold text-[var(--accent)]">
                  &ldquo;{searchTerm.trim()}&rdquo;
                </span>
              </span>
            )}
          </p>

          {hasActiveQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('All');
              }}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4 transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* 5. Constituency Table or Contextual Empty/Error State */}
        {fetchError ? (
          <div className="p-6 bg-[var(--danger-bg)] border border-[var(--danger-border)] rounded-md text-xs sm:text-sm text-[var(--danger-text)]">
            <p className="font-semibold mb-1">Unable to load constituency records</p>
            <p className="opacity-90">{fetchError}</p>
          </div>
        ) : filteredConstituencies.length > 0 ? (
          <ConstituencyTable constituencies={filteredConstituencies} />
        ) : (
          <div className="flex flex-col items-center justify-center py-14 px-4 text-center bg-[var(--card)] border border-[var(--border)] rounded-md">
            <SearchIcon className="w-7 h-7 text-[var(--text-muted)] mb-2.5" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1 font-serif">
              {searchTerm.trim()
                ? 'No constituencies matched your search'
                : `No ${statusFilter.toLowerCase()} constituency records`}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-4 max-w-sm leading-relaxed">
              {searchTerm.trim()
                ? `No records matched "${searchTerm.trim()}"${
                    statusFilter !== 'All' ? ` under the ${statusFilter} filter` : ''
                  }.`
                : `There are currently no constituencies with "${statusFilter}" report status in this dataset.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('All');
              }}
              className="px-3.5 py-1.5 bg-[#355C48] text-white text-xs font-medium rounded-md hover:bg-[#2A4B3A] transition-colors"
            >
              Show all constituencies
            </button>
          </div>
        )}
          </>
        )}
      </div>
    </>
  );
}

// Fetch data at build time for fast page loads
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
    const message = err instanceof Error ? err.message : 'Failed to fetch constituency records.';
    return {
      props: {
        initialConstituencies: [],
        fetchError: message,
      },
      revalidate: 30,
    };
  }
}
