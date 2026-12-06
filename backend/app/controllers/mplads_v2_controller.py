from decimal import Decimal
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import models
from app.schemas import v2_schemas

router = APIRouter(
    prefix="/api/v2",
    tags=["MPLADS v2"],
)

SUPPORTED_TERM = 17
PARLIAMENTARY_TERM_LABEL = "17th Lok Sabha (2019-2024)"
SOURCE_DATASET_LABEL = "in-rolls/mplads works_ls17.csv"
VERIFICATION_STATUS_LABEL = "third_party_unverified_portal_scrape"


def _validate_term(term: int) -> None:
    if term != SUPPORTED_TERM:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported parliamentary term '{term}'. Only term={SUPPORTED_TERM} (17th Lok Sabha) is available.",
        )


def _to_float_or_none(val) -> float | None:
    if val is None:
        return None
    return float(Decimal(str(val)).quantize(Decimal("0.01")))


@router.get("/constituencies", response_model=List[v2_schemas.ConstituencySummaryV2])
def get_constituencies_v2(
    term: int = Query(default=17, description="Lok Sabha term number (only 17 supported)"),
    db: Session = Depends(get_db),
):
    """Return the 16 target Karnataka constituencies with 17th LS MPLADS summaries."""
    _validate_term(term)
    try:
        aliases = (
            db.query(models.ConstituencyAlias)
            .filter(models.ConstituencyAlias.is_target_scope.is_(True))
            .order_by(models.ConstituencyAlias.canonical_name)
            .all()
        )
        if not aliases:
            return []

        batch = (
            db.query(models.DataImportBatch)
            .filter(
                models.DataImportBatch.lok_sabha_number == term,
                models.DataImportBatch.status == "completed",
                models.DataImportBatch.rows_inserted > 0,
            )
            .order_by(models.DataImportBatch.id.desc())
            .first()
        )

        # Aggregate counts & stage-separated sums per constituency_alias_id
        agg_rows = (
            db.query(
                models.MpladsWork.constituency_alias_id,
                models.MpladsWork.work_status,
                func.count(models.MpladsWork.id),
                func.sum(models.MpladsWork.recommended_amount_inr),
                func.sum(models.MpladsWork.actual_amount_inr),
                func.max(models.MpladsWork.mp_id),
                func.max(models.MpladsWork.mp_name),
            )
            .filter(models.MpladsWork.lok_sabha_number == term)
            .group_by(models.MpladsWork.constituency_alias_id, models.MpladsWork.work_status)
            .all()
        )

        by_alias: dict[int, dict] = {}
        for alias_id, status, cnt, rec_sum, act_sum, mp_id, mp_name in agg_rows:
            entry = by_alias.setdefault(
                alias_id,
                {
                    "counts": {"recommended": 0, "sanctioned": 0, "completed": 0},
                    "rec_total": None,
                    "sanc_total": None,
                    "act_total": None,
                    "mp_id": mp_id,
                    "mp_name": mp_name,
                },
            )
            if status in entry["counts"]:
                entry["counts"][status] = cnt
            if status == "recommended" and rec_sum is not None:
                entry["rec_total"] = float(rec_sum)
            elif status == "sanctioned" and rec_sum is not None:
                entry["sanc_total"] = float(rec_sum)
            elif status == "completed" and act_sum is not None:
                entry["act_total"] = float(act_sum)

        results: List[v2_schemas.ConstituencySummaryV2] = []
        for a in aliases:
            info = by_alias.get(
                a.id,
                {
                    "counts": {"recommended": 0, "sanctioned": 0, "completed": 0},
                    "rec_total": None,
                    "sanc_total": None,
                    "act_total": None,
                    "mp_id": None,
                    "mp_name": None,
                },
            )
            results.append(
                v2_schemas.ConstituencySummaryV2(
                    constituency_id=a.constituency_id,
                    constituency_name=a.canonical_name,
                    url_slug=a.url_slug,
                    state="Karnataka",
                    parliamentary_term=PARLIAMENTARY_TERM_LABEL,
                    lok_sabha_number=term,
                    mp_id=info["mp_id"],
                    mp_name=info["mp_name"],
                    work_counts=v2_schemas.WorkCountsByStatusV2(**info["counts"]),
                    financial_summary=v2_schemas.FinancialSummaryV2(
                        recommended_total_inr=info["rec_total"],
                        sanctioned_total_inr=info["sanc_total"],
                        released_total_inr=None,
                        actual_completed_expenditure_inr=info["act_total"],
                    ),
                    reporting_period_start=batch.reporting_period_start if batch else None,
                    reporting_period_end=batch.reporting_period_end if batch else None,
                    data_coverage_notice=v2_schemas.COVERAGE_NOTICE_17LS,
                    verification_status=VERIFICATION_STATUS_LABEL,
                    source_dataset=SOURCE_DATASET_LABEL,
                )
            )
        return results
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="Database error while retrieving MPLADS constituencies.")


@router.get("/dashboard/{slug}", response_model=v2_schemas.DashboardResponseV2)
def get_dashboard_v2(
    slug: str,
    term: int = Query(default=17, description="Lok Sabha term number (only 17 supported)"),
    db: Session = Depends(get_db),
):
    """Return stage-separated 17th LS MPLADS dashboard data for a target constituency slug."""
    _validate_term(term)
    try:
        alias = (
            db.query(models.ConstituencyAlias)
            .filter(
                func.lower(models.ConstituencyAlias.url_slug) == slug.lower().strip(),
                models.ConstituencyAlias.is_target_scope.is_(True),
            )
            .first()
        )
        if not alias:
            raise HTTPException(status_code=404, detail="Constituency not found in 17th Lok Sabha target scope.")

        works = (
            db.query(models.MpladsWork)
            .filter(
                models.MpladsWork.constituency_alias_id == alias.id,
                models.MpladsWork.lok_sabha_number == term,
            )
            .order_by(models.MpladsWork.recommendation_date.desc(), models.MpladsWork.id.asc())
            .all()
        )

        batch = (
            db.query(models.DataImportBatch)
            .filter(
                models.DataImportBatch.lok_sabha_number == term,
                models.DataImportBatch.status == "completed",
                models.DataImportBatch.rows_inserted > 0,
            )
            .order_by(models.DataImportBatch.id.desc())
            .first()
        )

        counts = {"recommended": 0, "sanctioned": 0, "completed": 0}
        rec_total: Decimal | None = None
        sanc_total: Decimal | None = None
        act_total: Decimal | None = None
        mp_id = None
        mp_name = None

        for w in works:
            if not mp_id and w.mp_id:
                mp_id = w.mp_id
                mp_name = w.mp_name
            if w.work_status in counts:
                counts[w.work_status] += 1
            if w.work_status == "recommended" and w.recommended_amount_inr is not None:
                val = Decimal(str(w.recommended_amount_inr))
                rec_total = (rec_total or Decimal("0.00")) + val
            elif w.work_status == "sanctioned" and w.recommended_amount_inr is not None:
                val = Decimal(str(w.recommended_amount_inr))
                sanc_total = (sanc_total or Decimal("0.00")) + val
            elif w.work_status == "completed" and w.actual_amount_inr is not None:
                val = Decimal(str(w.actual_amount_inr))
                act_total = (act_total or Decimal("0.00")) + val

        agency_rows = (
            db.query(
                models.ImplementingAgency.id,
                models.ImplementingAgency.normalized_name,
                models.ImplementingAgency.agency_classification,
                func.count(models.MpladsWork.id),
                func.sum(models.MpladsWork.recommended_amount_inr),
                func.sum(models.MpladsWork.actual_amount_inr),
            )
            .join(models.MpladsWork, models.MpladsWork.implementing_agency_id == models.ImplementingAgency.id)
            .filter(
                models.MpladsWork.constituency_alias_id == alias.id,
                models.MpladsWork.lok_sabha_number == term,
            )
            .group_by(
                models.ImplementingAgency.id,
                models.ImplementingAgency.normalized_name,
                models.ImplementingAgency.agency_classification,
            )
            .order_by(func.count(models.MpladsWork.id).desc())
            .all()
        )

        agencies = [
            v2_schemas.ImplementingAgencySummaryV2(
                id=aid,
                ida_name=aname,
                agency_classification=aclass,
                work_count=wcnt,
                recommended_amount_inr=_to_float_or_none(rsum),
                actual_amount_inr=_to_float_or_none(asum),
            )
            for aid, aname, aclass, wcnt, rsum, asum in agency_rows
        ]

        work_items = [
            v2_schemas.WorkRecordV2(
                id=w.id,
                source_record_id=w.source_record_id,
                source_work_id=w.source_work_id,
                source_recommendation_dtl_id=w.source_recommendation_dtl_id,
                work_status=w.work_status,
                tile_label=w.tile_label,
                work_category=w.work_category,
                work_description=w.work_description,
                ida_name=w.ida_name_raw,
                recommendation_date=w.recommendation_date,
                actual_end_date=w.actual_end_date,
                recommended_amount_inr=_to_float_or_none(w.recommended_amount_inr),
                sanctioned_amount_inr=_to_float_or_none(w.sanctioned_amount_inr),
                released_amount_inr=None,
                actual_amount_inr=_to_float_or_none(w.actual_amount_inr),
            )
            for w in works
        ]

        return v2_schemas.DashboardResponseV2(
            constituency_id=alias.constituency_id,
            constituency_name=alias.canonical_name,
            url_slug=alias.url_slug,
            state="Karnataka",
            parliamentary_term=PARLIAMENTARY_TERM_LABEL,
            lok_sabha_number=term,
            mp_id=mp_id,
            mp_name=mp_name,
            work_counts_by_status=v2_schemas.WorkCountsByStatusV2(**counts),
            work_status_distribution=counts,
            financial_summary=v2_schemas.FinancialSummaryV2(
                recommended_total_inr=_to_float_or_none(rec_total),
                sanctioned_total_inr=_to_float_or_none(sanc_total),
                released_total_inr=None,
                actual_completed_expenditure_inr=_to_float_or_none(act_total),
            ),
            implementing_agencies=agencies,
            works=work_items,
            reporting_period_start=batch.reporting_period_start if batch else None,
            reporting_period_end=batch.reporting_period_end if batch else None,
            data_coverage_notice=v2_schemas.COVERAGE_NOTICE_17LS,
            verification_status=VERIFICATION_STATUS_LABEL,
            source_dataset=SOURCE_DATASET_LABEL,
        )
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="Database error while retrieving MPLADS dashboard.")


@router.get("/historical-16ls/constituencies", response_model=List[v2_schemas.Historical16ConstituencySummary])
def get_historical_16ls_constituencies(db: Session = Depends(get_db)):
    """Return imported 16th Lok Sabha (2014-2019) Karnataka fund summaries (separate from demo and 17th LS)."""
    try:
        aliases = (
            db.query(models.ConstituencyAlias)
            .filter(models.ConstituencyAlias.is_target_scope.is_(True))
            .order_by(models.ConstituencyAlias.canonical_name)
            .all()
        )
        rows = (
            db.query(models.Mplads16FundSummary)
            .filter(models.Mplads16FundSummary.lok_sabha_number == 16)
            .all()
        )
        by_alias: dict[int, list[models.Mplads16FundSummary]] = {}
        for r in rows:
            if r.constituency_alias_id:
                by_alias.setdefault(r.constituency_alias_id, []).append(r)

        results: List[v2_schemas.Historical16ConstituencySummary] = []
        for a in aliases:
            items = by_alias.get(a.id, [])
            if not items:
                continue
            ent = sum((Decimal(str(i.total_entitlement_inr)) for i in items if i.total_entitlement_inr is not None), Decimal("0.00"))
            rel = sum((Decimal(str(i.total_goi_release_inr)) for i in items if i.total_goi_release_inr is not None), Decimal("0.00"))
            pend = sum((Decimal(str(i.release_pending_inr)) for i in items if i.release_pending_inr is not None), Decimal("0.00"))
            unspent = sum((Decimal(str(i.unspent_balance_inr)) for i in items if i.unspent_balance_inr is not None), Decimal("0.00"))
            reasons = "; ".join(sorted({i.reasons_for_not_rel for i in items if i.reasons_for_not_rel})) or None
            results.append(
                v2_schemas.Historical16ConstituencySummary(
                    constituency_id=a.constituency_id,
                    constituency_name=a.canonical_name,
                    url_slug=a.url_slug,
                    state="Karnataka",
                    mp_names=[i.mp_name for i in items],
                    total_entitlement_inr=float(ent),
                    total_goi_release_inr=float(rel),
                    release_pending_inr=float(pend),
                    unspent_balance_inr=float(unspent),
                    reasons_for_not_rel=reasons,
                    as_on_date=items[0].as_on_date,
                    verification_status=items[0].verification_status,
                )
            )
        return results
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="Database error while retrieving 16th LS historical summaries.")


@router.get("/historical-16ls/dashboard/{slug}", response_model=v2_schemas.Historical16DashboardResponse)
def get_historical_16ls_dashboard(slug: str, db: Session = Depends(get_db)):
    """Return 16th LS historical fund summary & deterministic forensic indicators for a target constituency."""
    try:
        alias = (
            db.query(models.ConstituencyAlias)
            .filter(
                func.lower(models.ConstituencyAlias.url_slug) == slug.lower().strip(),
                models.ConstituencyAlias.is_target_scope.is_(True),
            )
            .first()
        )
        if not alias:
            raise HTTPException(status_code=404, detail="Constituency not found in 16th LS target scope.")

        items = (
            db.query(models.Mplads16FundSummary)
            .filter(
                models.Mplads16FundSummary.constituency_alias_id == alias.id,
                models.Mplads16FundSummary.lok_sabha_number == 16,
            )
            .all()
        )
        if not items:
            raise HTTPException(status_code=404, detail="No imported 16th LS historical records for this constituency.")

        ent = sum((Decimal(str(i.total_entitlement_inr)) for i in items if i.total_entitlement_inr is not None), Decimal("0.00"))
        rel = sum((Decimal(str(i.total_goi_release_inr)) for i in items if i.total_goi_release_inr is not None), Decimal("0.00"))
        pend = sum((Decimal(str(i.release_pending_inr)) for i in items if i.release_pending_inr is not None), Decimal("0.00"))
        unsanc = sum((Decimal(str(i.unsanctioned_balance_inr)) for i in items if i.unsanctioned_balance_inr is not None), Decimal("0.00"))
        unspent = sum((Decimal(str(i.unspent_balance_inr)) for i in items if i.unspent_balance_inr is not None), Decimal("0.00"))

        indicators: List[v2_schemas.Historical16Indicator] = []
        if pend > 0:
            reasons = "; ".join(sorted({i.reasons_for_not_rel for i in items if i.reasons_for_not_rel})) or "Reasons not specified in source"
            indicators.append(
                v2_schemas.Historical16Indicator(
                    id="pending-goi-release",
                    title=f"Pending GoI Release (₹{float(pend)/1e7:.2f} Cr)",
                    severity="High" if pend >= Decimal("50000000") else "Medium",
                    finding=f"₹{float(pend):,.0f} of 16th LS MPLADS entitlement remained unreleased as on 21/08/2022. Source reason: {reasons}",
                    supporting_figures=f"Entitlement: ₹{float(ent):,.0f} | Released: ₹{float(rel):,.0f} | Pending: ₹{float(pend):,.0f}",
                )
            )
        if unsanc < 0:
            indicators.append(
                v2_schemas.Historical16Indicator(
                    id="negative-unsanctioned",
                    title="Negative Unsanctioned Balance",
                    severity="Medium",
                    finding="Sanctioned commitments exceeded available released funds at the time of reporting.",
                    supporting_figures=f"UnSanctionBalance: ₹{float(unsanc):,.0f}",
                )
            )
        if unspent >= Decimal("20000000"):
            indicators.append(
                v2_schemas.Historical16Indicator(
                    id="high-unspent-balance",
                    title=f"Unspent Balance Above ₹2 Cr (₹{float(unspent)/1e7:.2f} Cr)",
                    severity="Low",
                    finding="Significant unspent balance remained with the nodal district authority as on 21/08/2022.",
                    supporting_figures=f"UnspentBalance: ₹{float(unspent):,.0f}",
                )
            )

        return v2_schemas.Historical16DashboardResponse(
            constituency_id=alias.constituency_id,
            constituency_name=alias.canonical_name,
            url_slug=alias.url_slug,
            state="Karnataka",
            as_on_date=items[0].as_on_date,
            verification_status=items[0].verification_status,
            source_dataset=items[0].original_dataset_name,
            mp_records=[
                v2_schemas.Historical16MPItem(
                    mp_name=i.mp_name,
                    district=i.district,
                    total_entitlement_inr=_to_float_or_none(i.total_entitlement_inr),
                    total_goi_release_inr=_to_float_or_none(i.total_goi_release_inr),
                    release_pending_inr=_to_float_or_none(i.release_pending_inr),
                    unsanctioned_balance_inr=_to_float_or_none(i.unsanctioned_balance_inr),
                    unspent_balance_inr=_to_float_or_none(i.unspent_balance_inr),
                    last_inst_number=i.last_inst_number,
                    last_inst_year=i.last_inst_year,
                    last_release_date=i.last_release_date,
                    pending_installments=i.pending_installments,
                    reasons_for_not_rel=i.reasons_for_not_rel,
                )
                for i in items
            ],
            total_entitlement_inr=float(ent),
            total_goi_release_inr=float(rel),
            release_pending_inr=float(pend),
            unsanctioned_balance_inr=float(unsanc),
            unspent_balance_inr=float(unspent),
            forensic_indicators=indicators,
        )
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=500, detail="Database error while retrieving 16th LS dashboard.")
