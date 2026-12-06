from datetime import date
from typing import Dict, List, Optional
from pydantic import BaseModel


COVERAGE_NOTICE_17LS = (
    "MPLADS work records shown here are based on available 17th Lok Sabha data, "
    "covering recommendations recorded between 21 June 2023 and 16 March 2024. "
    "This dataset does not represent the complete 2019–2024 parliamentary term."
)


class FinancialSummaryV2(BaseModel):
    recommended_total_inr: Optional[float] = None
    sanctioned_total_inr: Optional[float] = None
    released_total_inr: Optional[float] = None
    actual_completed_expenditure_inr: Optional[float] = None
    currency: str = "INR"
    note: str = (
        "Recommended, sanctioned, and actual completed amounts are reported separately. "
        "released_total_inr is null because released_amount is not present in the source dataset."
    )


class WorkCountsByStatusV2(BaseModel):
    recommended: int = 0
    sanctioned: int = 0
    completed: int = 0


class ConstituencySummaryV2(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    parliamentary_term: str
    lok_sabha_number: int
    mp_id: Optional[str] = None
    mp_name: Optional[str] = None
    work_counts: WorkCountsByStatusV2
    financial_summary: FinancialSummaryV2
    reporting_period_start: Optional[date] = None
    reporting_period_end: Optional[date] = None
    data_coverage_notice: str
    verification_status: str
    source_dataset: str


class Historical16MPItem(BaseModel):
    mp_name: str
    district: Optional[str] = None
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unsanctioned_balance_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    last_inst_number: Optional[str] = None
    last_inst_year: Optional[str] = None
    last_release_date: Optional[date] = None
    pending_installments: Optional[str] = None
    reasons_for_not_rel: Optional[str] = None


class Historical16Indicator(BaseModel):
    id: str
    title: str
    severity: str
    finding: str
    supporting_figures: str


class Historical16ConstituencySummary(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    lok_sabha_number: int = 16
    data_source_type: str = "historical_import"
    mp_names: List[str]
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    reasons_for_not_rel: Optional[str] = None
    as_on_date: date
    verification_status: str


class Historical16DashboardResponse(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    parliamentary_term: str = "16th Lok Sabha (2014-2019)"
    lok_sabha_number: int = 16
    data_source_type: str = "historical_import"
    as_on_date: date
    verification_status: str
    source_dataset: str
    mp_records: List[Historical16MPItem]
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unsanctioned_balance_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    forensic_indicators: List[Historical16Indicator]


class ImplementingAgencySummaryV2(BaseModel):
    id: int
    ida_name: str
    agency_classification: str
    work_count: int
    recommended_amount_inr: Optional[float] = None
    actual_amount_inr: Optional[float] = None


class WorkRecordV2(BaseModel):
    id: int
    source_record_id: str
    source_work_id: Optional[str] = None
    source_recommendation_dtl_id: Optional[str] = None
    work_status: str
    tile_label: str
    work_category: Optional[str] = None
    work_description: str
    ida_name: Optional[str] = None
    recommendation_date: Optional[date] = None
    actual_end_date: Optional[date] = None
    recommended_amount_inr: Optional[float] = None
    sanctioned_amount_inr: Optional[float] = None
    released_amount_inr: Optional[float] = None
    actual_amount_inr: Optional[float] = None


class DashboardResponseV2(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    parliamentary_term: str
    lok_sabha_number: int
    mp_id: Optional[str] = None
    mp_name: Optional[str] = None
    work_counts_by_status: WorkCountsByStatusV2
    work_status_distribution: Dict[str, int]
    financial_summary: FinancialSummaryV2
    implementing_agencies: List[ImplementingAgencySummaryV2]
    works: List[WorkRecordV2]
    reporting_period_start: Optional[date] = None
    reporting_period_end: Optional[date] = None
    data_coverage_notice: str
    verification_status: str
    source_dataset: str


class Historical16MPItem(BaseModel):
    mp_name: str
    district: Optional[str] = None
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unsanctioned_balance_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    last_inst_number: Optional[str] = None
    last_inst_year: Optional[str] = None
    last_release_date: Optional[date] = None
    pending_installments: Optional[str] = None
    reasons_for_not_rel: Optional[str] = None


class Historical16Indicator(BaseModel):
    id: str
    title: str
    severity: str
    finding: str
    supporting_figures: str


class Historical16ConstituencySummary(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    lok_sabha_number: int = 16
    data_source_type: str = "historical_import"
    mp_names: List[str]
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    reasons_for_not_rel: Optional[str] = None
    as_on_date: date
    verification_status: str


class Historical16DashboardResponse(BaseModel):
    constituency_id: Optional[int]
    constituency_name: str
    url_slug: str
    state: str
    parliamentary_term: str = "16th Lok Sabha (2014-2019)"
    lok_sabha_number: int = 16
    data_source_type: str = "historical_import"
    as_on_date: date
    verification_status: str
    source_dataset: str
    mp_records: List[Historical16MPItem]
    total_entitlement_inr: Optional[float] = None
    total_goi_release_inr: Optional[float] = None
    release_pending_inr: Optional[float] = None
    unsanctioned_balance_inr: Optional[float] = None
    unspent_balance_inr: Optional[float] = None
    forensic_indicators: List[Historical16Indicator]
