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
