
export interface Constituency {
  id: number;
  mp_name: string;
  constituency_name: string;
  state: string;
  transparency_status: 'Current' | 'Outdated' | 'Missing';
  last_report_date: string;
  mp_email: string; 
}


export interface SpendingByCategory {
  category: string;
  amount: number;
  percentage: number;
}

export interface TopContractor {
  name: string;
  amount: number;
}

export interface AIInsight {
  id: number;
  title: string;
  finding: string;
  severity: 'High' | 'Medium' | 'Low';
}

export interface DashboardData {
  mp_name: string;
  constituency_name: string;
  id: number;
  last_report_date: string;
  state: string;
  total_expenditure: number;
  total_projects: number;
  spending_by_category: SpendingByCategory[];
  top_10_contractors: TopContractor[];
  ai_insights: AIInsight[];
}

// --- API v2 Types (17th Lok Sabha Real MPLADS Data) ---
export interface FinancialSummaryV2 {
  recommended_total_inr: number | null;
  sanctioned_total_inr: number | null;
  released_total_inr: number | null;
  actual_completed_expenditure_inr: number | null;
  currency: string;
  note: string;
}

export interface WorkCountsByStatusV2 {
  recommended: number;
  sanctioned: number;
  completed: number;
}

export interface ConstituencySummaryV2 {
  constituency_id: number | null;
  constituency_name: string;
  url_slug: string;
  state: string;
  parliamentary_term: string;
  lok_sabha_number: number;
  mp_id: string | null;
  mp_name: string | null;
  work_counts: WorkCountsByStatusV2;
  financial_summary: FinancialSummaryV2;
  reporting_period_start: string | null;
  reporting_period_end: string | null;
  data_coverage_notice: string;
  verification_status: string;
  source_dataset: string;
}

export interface ImplementingAgencySummaryV2 {
  id: number;
  ida_name: string;
  agency_classification: string;
  work_count: number;
  recommended_amount_inr: number | null;
  actual_amount_inr: number | null;
}

export interface WorkRecordV2 {
  id: number;
  source_record_id: string;
  source_work_id: string | null;
  source_recommendation_dtl_id: string | null;
  work_status: string;
  tile_label: string;
  work_category: string | null;
  work_description: string;
  ida_name: string | null;
  recommendation_date: string | null;
  actual_end_date: string | null;
  recommended_amount_inr: number | null;
  sanctioned_amount_inr: number | null;
  released_amount_inr: number | null;
  actual_amount_inr: number | null;
}

export interface DashboardResponseV2 {
  constituency_id: number | null;
  constituency_name: string;
  url_slug: string;
  state: string;
  parliamentary_term: string;
  lok_sabha_number: number;
  mp_id: string | null;
  mp_name: string | null;
  work_counts_by_status: WorkCountsByStatusV2;
  work_status_distribution: Record<string, number>;
  financial_summary: FinancialSummaryV2;
  implementing_agencies: ImplementingAgencySummaryV2[];
  works: WorkRecordV2[];
  reporting_period_start: string | null;
  reporting_period_end: string | null;
  data_coverage_notice: string;
  verification_status: string;
  source_dataset: string;
}