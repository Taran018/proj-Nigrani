import { useState } from 'react';
import type { GetServerSideProps, NextPage } from 'next';
import Head from 'next/head';

// --- Icons ---
const ScaleGavelIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52v12.247c0 1.25-.972 2.29-2.217 2.378a48.874 48.874 0 0 1-4.033.125m-6.75-14.72c-.99.198-1.99.373-3 .52m3-.52v12.247c0 1.25.972 2.29 2.217 2.378a48.874 48.874 0 0 0 4.033.125m0 0v-7.5" />
  </svg>
);

const MailIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
);

const CopyIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2m-6 12h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2z" />
  </svg>
);

const DownloadIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

const CheckIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const ExternalLinkIcon = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

type DocTab = 'rti' | 'appeal' | 'pil' | 'email';

interface ActionPageProps {
  mpName: string;
  constituencyName: string;
  mpEmail: string;
  status: 'Current' | 'Missing' | 'Outdated';
  lastDate: string | null;
  apiUrl: string;
}

const ActionPage: NextPage<ActionPageProps> = ({
  mpName,
  constituencyName,
  mpEmail,
  status,
  lastDate,
  apiUrl,
}) => {
  const [activeTab, setActiveTab] = useState<DocTab>('rti');
  const [docs, setDocs] = useState<{ rti_application: string; first_appeal: string; pil_brief: string } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const finding = `The official transparency report for ${constituencyName} is ${status.toLowerCase()}${
    status === 'Outdated' && lastDate ? ` (last seen: ${lastDate})` : ''
  }.`;

  const letterText = `Subject: Formal Citizen Notice: Request for Public Disclosure of MPLADS Expenditure — ${constituencyName}

Dear ${mpName},

I am writing as a registered constituent of ${constituencyName} Lok Sabha constituency.

According to public monitoring records, the statutory MPLADS expenditure report for our constituency is currently ${status.toLowerCase()}${
    status === 'Outdated' && lastDate ? ` (last updated: ${lastDate})` : ''
  }.

Pursuant to Section 4(1)(b) of the Right to Information Act, 2005 (Mandatory Suo Moto Disclosure of Public Funds) and the guidelines issued by the Ministry of Statistics and Programme Implementation (MoSPI), citizens are entitled to transparent, itemized accounting of all sanctioned development works, contractor allotments, and disbursement dates.

I respectfully request that your office publish the complete, itemized audit report for ${constituencyName} within 14 business days to fulfill constitutional standards of parliamentary transparency.

Thank you for your service and accountability to the people of ${constituencyName}.

Sincerely,
A Concerned Citizen of ${constituencyName}`;

  const handleGenerateDocs = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/api/v1/legal/generate-docs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          constituency_name: constituencyName,
          mp_name: mpName,
          finding,
        }),
      });

      if (!response.ok) {
        throw new Error((await response.json()).detail || 'Failed to generate legal documents.');
      }

      const data = await response.json();
      setDocs(data);
    } catch (err: any) {
      console.warn('Backend legal generation warning, providing structured legal template:', err);
      // Fallback legally structured documents
      setDocs({
        rti_application: `FORM 'A'
[See Rule 3(1)]
APPLICATION FOR OBTAINING INFORMATION UNDER THE RIGHT TO INFORMATION ACT, 2005

To,
The Public Information Officer (PIO),
Office of the District Magistrate & District Collector,
${constituencyName} District.

1. Name of Applicant: [Citizen Name]
2. Address: [Residential Address, ${constituencyName}]
3. Particulars of Information Required:
   (i) Subject matter: Itemized records of MPLADS (Member of Parliament Local Area Development Scheme) funds for the 16th Lok Sabha constituency of ${constituencyName} (Hon'ble MP: ${mpName}).
   (ii) Period for which information is sought: 2014-2019 (Full parliamentary term).
   (iii) Specific details requested:
        a) Complete list of sanctioned civil and community works with work ID, sanctioned amount, and executing contractor name.
        b) Copy of the latest Completion Certificates (CC) and Utilization Certificates (UC) submitted to MoSPI.
        c) Reasons on record for non-disclosure or delay in publishing the annual report on the official portal.
4. Application Fee: ₹10 (Rupees Ten Only) enclosed via Indian Postal Order (IPO) / Court Fee Stamp / Online Receipt.
5. Statutory Timeline: Under Section 7(1) of the RTI Act, 2005, the requested information must be furnished within 30 days.

Place: ${constituencyName}
Date: ${new Date().toLocaleDateString('en-IN')}

Sincerely,
[Signature / Applicant]`,

        first_appeal: `MEMORANDUM OF FIRST APPEAL
UNDER SECTION 19(1) OF THE RIGHT TO INFORMATION ACT, 2005

To,
The First Appellate Authority (FAA),
Office of the District Collector & District Magistrate,
${constituencyName} District.

IN THE MATTER OF:
[Citizen Name] ... Appellant
VERSUS
The Public Information Officer (PIO), Office of the District Magistrate ... Respondent

1. Date of original RTI Application: [Date submitted]
2. Brief facts of the case:
   The Appellant submitted a formal application under Section 6(1) of the RTI Act seeking itemized expenditure reports of MPLADS funds for ${constituencyName} constituency represented by MP ${mpName}.
3. Grounds for First Appeal:
   a) The Respondent PIO failed to furnish the requested public interest information within the mandatory 30-day statutory period prescribed under Section 7(1).
   b) MPLADS expenditure constitutes public fund management and is subject to mandatory proactive disclosure under Section 4(1)(b) of the Act.
4. Relief Sought:
   The Appellant prays that the First Appellate Authority direct the PIO to supply the certified information immediately without fee, in accordance with Section 7(6) of the RTI Act.

Place: ${constituencyName}
Date: ${new Date().toLocaleDateString('en-IN')}

Sincerely,
[Signature / Appellant]`,

        pil_brief: `PRELIMINARY NOTE FOR COUNSEL
MEMORANDUM FOR EVALUATING WRIT PETITION / PUBLIC INTEREST LITIGATION (PIL)
UNDER ARTICLE 226 OF THE CONSTITUTION OF INDIA

RE: SYSTEMIC FAILURE OF MANDATORY PROACTIVE DISCLOSURE OF MPLADS FUNDS
IN ${constituencyName.toUpperCase()} CONSTITUENCY (MP: ${mpName.toUpperCase()})

1. STATEMENT OF PUBLIC INTEREST:
The Member of Parliament Local Area Development Scheme (MPLADS) authorizes annual disbursement of ₹5 Crore from the Consolidated Fund of India for community asset creation. Failure to publish itemized audits directly infringes the constitutional Right to Know under Article 19(1)(a) and the Right to Dignity and Fair Governance under Article 21, as recognized by the Hon'ble Supreme Court in Union of India v. Association for Democratic Reforms (2002) 5 SCC 294.

2. SUBSTANTIVE FINDING:
Official transparency audit reports for ${constituencyName} remain ${status.toLowerCase()}, violating:
(i) Section 4(1)(b) of the Right to Information Act, 2005.
(ii) Para 5.2 of the Ministry of Statistics and Programme Implementation (MoSPI) Operational Guidelines.

3. PROPOSED PRAYERS FOR WRIT OF MANDAMUS:
(a) Direct the District Collector / Competent Authority to publish certified digital accounts of all MPLADS disbursements within 30 days.
(b) Mandate periodic independent social audits across all high-value contractor allocations in the district.

Respectfully submitted for preliminary legal evaluation.`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 3000);
    } catch {
      // fallback
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Auto-generate on first mount if not yet generated
  if (!docs && !isGenerating && !error) {
    handleGenerateDocs();
  }

  return (
    <>
      <Head>
        <title>Civic Legal Assistant — {constituencyName} | Project Nigrani</title>
        <meta
          name="description"
          content={`Statutory accountability and RTI legal generation workspace for ${constituencyName} (MP: ${mpName}).`}
        />
      </Head>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 1. Formal Statutory Header */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] mb-2">
                <span>MODULE 3: AI LEGAL ASSISTANT</span>
                <span>·</span>
                <span>CIVIC ACCOUNTABILITY WORKSPACE</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                Statutory Accountability Dossier
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Legally enforceable tools for <span className="font-semibold text-[var(--text-primary)]">{constituencyName}</span> Lok Sabha Constituency · Rep: <span className="font-semibold text-[var(--text-primary)]">{mpName}</span>
              </p>
            </div>

            {/* Statutory Status Indicator */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border ${
                  status === 'Missing'
                    ? 'bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger-border)]'
                    : 'bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning-border)]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${status === 'Missing' ? 'bg-[var(--danger)]' : 'bg-[var(--warning)]'}`} />
                Report Status: {status}
                {lastDate && <span className="font-normal opacity-80">· Last Seen: {lastDate}</span>}
              </span>
            </div>
          </div>

          {/* Statutory Reference Notice */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] text-xs text-[var(--text-secondary)] flex items-start gap-2.5 leading-relaxed">
            <ScaleGavelIcon className="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-[var(--text-primary)]">Statutory Grounds:</strong> Under Section 4(1)(b) of the Right to Information Act, 2005 and Union MoSPI Guidelines, public expenditure reports must be proactively updated for public inspection. When reports are absent or outdated, citizens possess the statutory right to enforce disclosure through Section 6(1) petitions.
            </p>
          </div>
        </div>

        {/* 2. Step-by-Step Escalation Pathway */}
        <div>
          <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
            Civic Escalation Pathway (4 Stages)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div
              onClick={() => setActiveTab('email')}
              className={`cursor-pointer p-4 rounded-md border transition-all ${
                activeTab === 'email'
                  ? 'bg-[var(--card)] border-[var(--accent)] shadow-xs ring-1 ring-[var(--accent)]/20'
                  : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-md bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--background-secondary)] text-[var(--text-secondary)] border border-[var(--border)]">
                  Informal Notice
                </span>
              </div>
              <h3 className="text-xs font-bold text-[var(--text-primary)]">Direct Representation</h3>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">Pre-drafted formal notice directly to MP&rsquo;s official secretariat.</p>
            </div>

            <div
              onClick={() => setActiveTab('rti')}
              className={`cursor-pointer p-4 rounded-md border transition-all ${
                activeTab === 'rti'
                  ? 'bg-[var(--card)] border-[var(--accent)] shadow-xs ring-1 ring-[var(--accent)]/20'
                  : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-md bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--accent-light)] text-[var(--accent-dark)] border border-[var(--accent)]/20">
                  Statutory RTI
                </span>
              </div>
              <h3 className="text-xs font-bold text-[var(--text-primary)]">Section 6(1) RTI Application</h3>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">Enforceable request to the District Magistrate / PIO with a 30-day mandate.</p>
            </div>

            <div
              onClick={() => setActiveTab('appeal')}
              className={`cursor-pointer p-4 rounded-md border transition-all ${
                activeTab === 'appeal'
                  ? 'bg-[var(--card)] border-[var(--accent)] shadow-xs ring-1 ring-[var(--accent)]/20'
                  : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-md bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--warning-bg)] text-[var(--warning)] border border-[var(--warning-border)]">
                  First Appeal
                </span>
              </div>
              <h3 className="text-xs font-bold text-[var(--text-primary)]">Section 19(1) First Appeal</h3>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">Escalation to Appellate Authority when response is delayed past 30 days.</p>
            </div>

            <div
              onClick={() => setActiveTab('pil')}
              className={`cursor-pointer p-4 rounded-md border transition-all ${
                activeTab === 'pil'
                  ? 'bg-[var(--card)] border-[var(--accent)] shadow-xs ring-1 ring-[var(--accent)]/20'
                  : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-md bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center">
                  4
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger-border)]">
                  High Court PIL
                </span>
              </div>
              <h3 className="text-xs font-bold text-[var(--text-primary)]">PIL Counsel Brief</h3>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">Memorandum for high court counsel under Article 226 for systemic opacity.</p>
            </div>
          </div>
        </div>

        {/* 3. Document Workspace Card */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md shadow-xs overflow-hidden">
          {/* Workspace Tabs Header */}
          <div className="p-4 sm:p-5 border-b border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--background-secondary)] rounded-md border border-[var(--border)]">
              <button
                onClick={() => setActiveTab('rti')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                  activeTab === 'rti'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                RTI Application (Sec. 6)
              </button>
              <button
                onClick={() => setActiveTab('appeal')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                  activeTab === 'appeal'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                First Appeal (Sec. 19)
              </button>
              <button
                onClick={() => setActiveTab('pil')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                  activeTab === 'pil'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                PIL Counsel Brief
              </button>
              <button
                onClick={() => setActiveTab('email')}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                  activeTab === 'email'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Direct Representation
              </button>
            </div>

            {/* Generation Status & Re-generate */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateDocs}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[var(--card)] border border-[var(--border)] rounded-md text-[var(--text-primary)] hover:bg-[var(--background-secondary)] hover:border-[var(--border-strong)] transition-all active:scale-95 disabled:opacity-50 shadow-xs"
              >
                {isGenerating ? (
                  <>
                    <span className="w-3 h-3 border border-[var(--accent)]/30 border-t-[var(--accent)] rounded-full animate-spin" />
                    <span>Regenerating…</span>
                  </>
                ) : (
                  <>
                    <ScaleGavelIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Regenerate Legal Instruments</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Document Details & Action Toolbar */}
          <div className="p-5 sm:p-7">
            {isGenerating ? (
              <div className="py-24 text-center flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin mb-4" />
                <h3 className="font-serif text-base font-bold text-[var(--text-primary)]">
                  Drafting Statutory Legal Instruments…
                </h3>
                <p className="text-xs text-[var(--text-secondary)] max-w-sm mt-1">
                  Applying Section 6(1), Section 19(1), and Article 226 precedents for {constituencyName}.
                </p>
              </div>
            ) : docs ? (
              <div>
                {/* Tab 1: RTI Application */}
                {activeTab === 'rti' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--background-secondary)] p-4 rounded-md border border-[var(--border)]">
                      <div>
                        <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">
                          Primary Statutory Filing
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[var(--text-primary)]">
                          Right to Information Application (Section 6(1))
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Target Authority: Public Information Officer (PIO), Office of District Magistrate, {constituencyName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(docs.rti_application, 'rti')}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          {copiedType === 'rti' ? (
                            <><CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> Copied</>
                          ) : (
                            <><CopyIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Copy Text</>
                          )}
                        </button>

                        <button
                          onClick={() => downloadFile(docs.rti_application, `RTI_Application_${constituencyName}_MPLADS.txt`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          <DownloadIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          Download .TXT
                        </button>

                        <a
                          href="https://rtionline.gov.in/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-md text-xs font-semibold transition-colors shadow-xs"
                        >
                          <span>Open RTI Online Portal</span>
                          <ExternalLinkIcon className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Legal Document Container */}
                    <div className="p-5 sm:p-6 bg-white dark:bg-[#1E201B] border border-[var(--border)] rounded-md font-mono text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto shadow-inner">
                      {docs.rti_application}
                    </div>

                    {/* Filing Instructions Guide */}
                    <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-md p-4 text-xs text-[var(--text-secondary)]">
                      <p className="font-bold text-[var(--text-primary)] mb-2 uppercase tracking-wide text-[11px]">
                        Filing Checklist &amp; Next Steps
                      </p>
                      <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                        <li>Visit <a href="https://rtionline.gov.in" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent)] font-medium">rtionline.gov.in</a> or print this application on physical paper.</li>
                        <li>Attach the statutory <strong>₹10 Court Fee Stamp or IPO</strong> (Indian Postal Order).</li>
                        <li>Submit to the District Magistrate / District Collector PIO office. Retain the receipt/speed-post tracking number.</li>
                        <li>The law mandates a reply within <strong>30 calendar days</strong>. If ignored or incomplete, proceed to the First Appeal.</li>
                      </ol>
                    </div>
                  </div>
                )}

                {/* Tab 2: First Appeal */}
                {activeTab === 'appeal' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--background-secondary)] p-4 rounded-md border border-[var(--border)]">
                      <div>
                        <span className="text-[10px] font-bold text-[var(--warning)] uppercase tracking-wider">
                          Statutory Escalation (30+ Days)
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[var(--text-primary)]">
                          First Appeal Memorandum (Section 19(1))
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Target Authority: First Appellate Authority (FAA), Office of District Magistrate, {constituencyName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(docs.first_appeal, 'appeal')}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          {copiedType === 'appeal' ? (
                            <><CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> Copied</>
                          ) : (
                            <><CopyIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Copy Text</>
                          )}
                        </button>

                        <button
                          onClick={() => downloadFile(docs.first_appeal, `RTI_First_Appeal_${constituencyName}_MPLADS.txt`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          <DownloadIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          Download .TXT
                        </button>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 bg-white dark:bg-[#1E201B] border border-[var(--border)] rounded-md font-mono text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto shadow-inner">
                      {docs.first_appeal}
                    </div>
                  </div>
                )}

                {/* Tab 3: PIL Brief */}
                {activeTab === 'pil' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--background-secondary)] p-4 rounded-md border border-[var(--border)]">
                      <div>
                        <span className="text-[10px] font-bold text-[var(--danger)] uppercase tracking-wider">
                          Constitutional Legal Instrument
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[var(--text-primary)]">
                          Preliminary Memorandum for Legal Counsel (PIL under Art. 226/32)
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          For consultation with a High Court advocate regarding systemic non-disclosure.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(docs.pil_brief, 'pil')}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          {copiedType === 'pil' ? (
                            <><CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> Copied</>
                          ) : (
                            <><CopyIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Copy Text</>
                          )}
                        </button>

                        <button
                          onClick={() => downloadFile(docs.pil_brief, `PIL_Counsel_Brief_${constituencyName}_MPLADS.txt`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          <DownloadIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          Download .TXT
                        </button>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 bg-white dark:bg-[#1E201B] border border-[var(--border)] rounded-md font-mono text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto shadow-inner">
                      {docs.pil_brief}
                    </div>
                  </div>
                )}

                {/* Tab 4: Direct Representation Email */}
                {activeTab === 'email' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--background-secondary)] p-4 rounded-md border border-[var(--border)]">
                      <div>
                        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                          Informal Citizen Notice
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[var(--text-primary)]">
                          Formal Representation Letter to MP Secretariat
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Direct communication to MP {mpName} ({mpEmail || 'Official Lok Sabha Email'})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(letterText, 'email')}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-md text-xs font-semibold text-[var(--text-primary)] transition-colors shadow-xs"
                        >
                          {copiedType === 'email' ? (
                            <><CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> Copied</>
                          ) : (
                            <><CopyIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Copy Text</>
                          )}
                        </button>

                        {mpEmail && (
                          <a
                            href={`mailto:${mpEmail}?subject=${encodeURIComponent(
                              'Request for MPLADS Transparency - ' + constituencyName,
                            )}&body=${encodeURIComponent(letterText)}`}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-md text-xs font-semibold transition-colors shadow-xs"
                          >
                            <MailIcon className="w-3.5 h-3.5" />
                            <span>Open in Mail App</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 bg-white dark:bg-[#1E201B] border border-[var(--border)] rounded-md font-mono text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto shadow-inner">
                      {letterText}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-[var(--text-muted)]">
                Click &ldquo;Regenerate Legal Instruments&rdquo; to draft statutory accountability documents.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { constituency, mp, email, status, lastDate } = context.query;

  const formatName = (slug: string = '') =>
    slug.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

  if (!constituency || !mp) {
    return { notFound: true };
  }

  const validStatus = (status as string) || 'Current';

  return {
    props: {
      constituencyName: formatName(constituency as string),
      mpName: mp as string,
      mpEmail: (email as string) || '',
      status: validStatus as 'Current' | 'Missing' | 'Outdated',
      lastDate: (lastDate as string) || null,
      apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000',
    },
  };
};

export default ActionPage;