"""Idempotent importer for 17th Lok Sabha Karnataka MPLADS work-level records.

Stage A: supports --dry-run (reads CSV, validates 5,597 work rows and 48 summary
exclusions without touching the database).
Stage B: creates new tables, imports transactionally, and supports --rollback.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import re
import sys
from datetime import datetime, date
from decimal import Decimal, InvalidOperation
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

DEFAULT_CSV = Path(
    r"C:\Users\taran\.gemini\antigravity\brain\6bb2db54-b4d7-4dda-b1c0-11ec4fb0c207\scratch\karnataka_17th_works.csv"
)

TILE_TO_STATUS = {
    "Works Recommended": "recommended",
    "Works Sanctioned": "sanctioned",
    "Works Completed": "completed",
}


def make_slug(name: str) -> str:
    s = name.lower().strip()
    s = re.sub(r"[()]", "", s)
    s = re.sub(r"\s+", "-", s)
    return re.sub(r"-+", "-", s).strip("-")


def is_summary_row(row: dict[str, str]) -> bool:
    return (
        row.get("WORK_ID", "").strip() == ""
        and row.get("WORK_DESCRIPTION", "").strip() == ""
        and row.get("IDA_NAME", "").strip() == ""
        and row.get("RECOMMENDED_AMOUNT", "").strip() == ""
        and row.get("ACTUAL_AMOUNT", "").strip() == ""
        and row.get("Total_Amt", "").strip() != ""
    )


def parse_decimal(val: str | None) -> Decimal | None:
    if val is None or val.strip() == "":
        return None
    try:
        return Decimal(val.strip()).quantize(Decimal("0.01"))
    except (InvalidOperation, ValueError):
        return None


def parse_date(val: str | None) -> date | None:
    if not val or not val.strip():
        return None
    s = val.strip()
    for fmt in ("%d-%b-%Y", "%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    return None


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def run_dry_run(csv_path: Path) -> int:
    if not csv_path.exists():
        print(f"ERROR: CSV not found: {csv_path}")
        return 1

    total_csv_rows = 0
    target_rows = 0
    summary_excluded = 0
    work_rows = []
    seen_keys = set()
    collisions = 0
    rec_dates = []
    agencies = set()
    constituencies = set()

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            total_csv_rows += 1
            target_name = row.get("target_constituency_name", "").strip()
            if not target_name:
                continue
            target_rows += 1
            if is_summary_row(row):
                summary_excluded += 1
                continue

            key = (
                17,
                row.get("constituency_id", "").strip(),
                row.get("tile_label", "").strip(),
                row.get("source_record_id", "").strip(),
            )
            if key in seen_keys:
                collisions += 1
            seen_keys.add(key)
            work_rows.append(row)

            d_rec = parse_date(row.get("RECOMMENDATION_DATE"))
            if d_rec:
                rec_dates.append(d_rec)
            ida = row.get("IDA_NAME", "").strip()
            if ida:
                agencies.add(ida)
            constituencies.add(target_name)

    print("=== STAGE A DRY-RUN REPORT (NO DB CHANGES MADE) ===")
    print(f"Source CSV:                 {csv_path}")
    print(f"Total CSV rows read:        {total_csv_rows}")
    print(f"Target 16 scope rows:       {target_rows}")
    print(f"Summary rows excluded:      {summary_excluded}")
    print(f"Work-level rows to insert:  {len(work_rows)}")
    print(f"Unique composite keys:      {len(seen_keys)}")
    print(f"Key collisions:             {collisions}")
    print(f"Target constituencies:      {len(constituencies)}")
    print(f"Distinct IDA_NAMEs:         {len(agencies)}")
    if rec_dates:
        print(f"Recommendation date range:  {min(rec_dates)} to {max(rec_dates)}")
    return 0 if (len(work_rows) == 5597 and summary_excluded == 48 and collisions == 0) else 2


def run_import(csv_path: Path) -> int:
    from app.database import Base, SessionLocal, engine
    from app.models.models import (
        Constituency,
        ConstituencyAlias,
        DataImportBatch,
        ImplementingAgency,
        MpladsWork,
    )

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        rows_read = 0
        summary_excluded = 0
        rows_inserted = 0
        rows_skipped_duplicate = 0
        work_rows = []
        rec_dates = []

        with csv_path.open("r", encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                rows_read += 1
                if not row.get("target_constituency_name", "").strip():
                    continue
                if is_summary_row(row):
                    summary_excluded += 1
                    continue
                work_rows.append(row)
                d_rec = parse_date(row.get("RECOMMENDATION_DATE"))
                if d_rec:
                    rec_dates.append(d_rec)

        batch = DataImportBatch(
            dataset_name="in-rolls/mplads works_ls17.csv",
            source_url="https://raw.githubusercontent.com/in-rolls/mplads/main/data/works_ls17.csv.tar.gz",
            parliamentary_term="17th Lok Sabha (2019-2024)",
            lok_sabha_number=17,
            reporting_period_start=min(rec_dates) if rec_dates else None,
            reporting_period_end=max(rec_dates) if rec_dates else None,
            extraction_date=date(2026, 11, 29),
            verification_status="third_party_unverified_portal_scrape",
            source_file_sha256=sha256_file(csv_path),
            rows_read=rows_read,
            summary_rows_excluded=summary_excluded,
            status="in_progress",
            notes="16 target Karnataka constituencies only; partial 17th LS coverage (2023-06-21 to 2024-03-16).",
        )
        db.add(batch)
        db.flush()

        # Cache constituencies by lowercase name (stripping (SC)/(ST) for matching)
        const_by_base = {}
        for c in db.query(Constituency).all():
            base = re.sub(r"\s*\((SC|ST)\)\s*$", "", c.constituency_name, flags=re.I).strip().lower()
            const_by_base[base] = c

        alias_cache: dict[tuple[str, str], ConstituencyAlias] = {
            (a.portal_state_id, a.portal_constituency_id): a
            for a in db.query(ConstituencyAlias).all()
        }
        agency_cache: dict[str, ImplementingAgency] = {
            a.raw_name: a for a in db.query(ImplementingAgency).all()
        }
        existing_keys = set(
            db.query(
                MpladsWork.lok_sabha_number,
                MpladsWork.source_constituency_id,
                MpladsWork.tile_label,
                MpladsWork.source_record_id,
            ).all()
        )

        for row in work_rows:
            cid_portal = row["constituency_id"].strip()
            sid_portal = row["state_id"].strip()
            target_name = row["target_constituency_name"].strip()
            matched_const = const_by_base.get(target_name.lower())

            alias_key = (sid_portal, cid_portal)
            alias = alias_cache.get(alias_key)
            if not alias:
                alias = ConstituencyAlias(
                    constituency_id=matched_const.id if matched_const else None,
                    portal_state_id=sid_portal,
                    portal_constituency_id=cid_portal,
                    portal_constituency_name=row["constituency_name"].strip(),
                    canonical_name=matched_const.constituency_name if matched_const else target_name,
                    url_slug=make_slug(matched_const.constituency_name if matched_const else target_name),
                    match_type=row.get("constituency_match_type", "exact").strip(),
                    is_target_scope=True,
                )
                db.add(alias)
                db.flush()
                alias_cache[alias_key] = alias

            ida_raw = row.get("IDA_NAME", "").strip()
            agency = None
            if ida_raw:
                agency = agency_cache.get(ida_raw)
                if not agency:
                    agency = ImplementingAgency(
                        raw_name=ida_raw,
                        normalized_name=re.sub(r"\s+", " ", ida_raw).strip(),
                        agency_classification="unclassified_ida",
                        state_name=row.get("state_name", "Karnataka").strip(),
                    )
                    db.add(agency)
                    db.flush()
                    agency_cache[ida_raw] = agency

            tile_label = row["tile_label"].strip()
            src_rec_id = row["source_record_id"].strip()
            work_key = (17, cid_portal, tile_label, src_rec_id)
            if work_key in existing_keys:
                rows_skipped_duplicate += 1
                continue
            existing_keys.add(work_key)

            work = MpladsWork(
                import_batch_id=batch.id,
                constituency_id=matched_const.id if matched_const else None,
                constituency_alias_id=alias.id,
                implementing_agency_id=agency.id if agency else None,
                lok_sabha_number=17,
                tenure_id=row.get("tenure_id", "5").strip(),
                tenure_label=row.get("tenure_label", "17th Lok Sabha").strip(),
                house=row.get("house", "Lok Sabha").strip(),
                source_state_id=sid_portal,
                source_state_name=row.get("state_name", "Karnataka").strip(),
                source_constituency_id=cid_portal,
                source_constituency_name=row["constituency_name"].strip(),
                mp_id=row["mp_id"].strip(),
                mp_name=row["mp_name"].strip(),
                source_work_id=row.get("WORK_ID", "").strip() or None,
                source_recommendation_dtl_id=row.get("WORK_RECOMMENDATION_DTL_ID", "").strip() or None,
                source_record_id=src_rec_id,
                tile_label=tile_label,
                work_status=TILE_TO_STATUS.get(tile_label, "unknown"),
                file_status=row.get("FILE_STATUS", "").strip() or None,
                activity_name=row.get("ACTIVITY_NAME", "").strip() or None,
                work_category=row.get("WORK_CATEGORY", "").strip() or None,
                work_description=row["WORK_DESCRIPTION"].strip(),
                letter_no=row.get("LETTER_NO", "").strip() or None,
                ida_name_raw=ida_raw or None,
                recommendation_date=parse_date(row.get("RECOMMENDATION_DATE")),
                actual_end_date=parse_date(row.get("ACTUAL_END_DATE")),
                recommended_amount_inr=parse_decimal(row.get("RECOMMENDED_AMOUNT")),
                sanctioned_amount_inr=None,
                released_amount_inr=None,
                actual_amount_inr=parse_decimal(row.get("ACTUAL_AMOUNT")),
                original_currency="INR",
                original_dataset_name=row.get("original_dataset_name", "in-rolls/mplads works_ls17.csv").strip(),
                original_source_url=row.get("original_source_url", "").strip(),
                extraction_date=date(2026, 11, 29),
                verification_status=row.get("data_verification_status", "third_party_unverified_portal_scrape").strip(),
            )
            db.add(work)
            rows_inserted += 1

        batch.rows_inserted = rows_inserted
        batch.rows_skipped_duplicate = rows_skipped_duplicate
        batch.status = "completed"
        db.commit()
        print(
            f"Import complete: batch_id={batch.id}, inserted={rows_inserted}, "
            f"skipped_duplicate={rows_skipped_duplicate}, summary_excluded={summary_excluded}"
        )
        return 0
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def run_rollback(batch_id: int) -> int:
    from app.database import SessionLocal
    from app.models.models import DataImportBatch, ImplementingAgency, MpladsWork

    db = SessionLocal()
    try:
        batch = db.query(DataImportBatch).filter(DataImportBatch.id == batch_id).first()
        if not batch:
            print(f"Batch {batch_id} not found.")
            return 1
        deleted_works = db.query(MpladsWork).filter(MpladsWork.import_batch_id == batch_id).delete()
        # Clean up orphaned implementing agencies with no remaining works
        used_agency_ids = {
            r[0] for r in db.query(MpladsWork.implementing_agency_id).filter(MpladsWork.implementing_agency_id.isnot(None)).distinct()
        }
        deleted_agencies = 0
        if used_agency_ids:
            deleted_agencies = db.query(ImplementingAgency).filter(~ImplementingAgency.id.in_(used_agency_ids)).delete(synchronize_session=False)
        else:
            deleted_agencies = db.query(ImplementingAgency).delete()
        batch.status = "rolled_back"
        db.commit()
        print(f"Rolled back batch_id={batch_id}: deleted_works={deleted_works}, deleted_orphaned_agencies={deleted_agencies}")
        return 0
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def main() -> int:
    ap = argparse.ArgumentParser(description="17th Lok Sabha Karnataka MPLADS Importer")
    ap.add_argument("--csv", type=Path, default=DEFAULT_CSV)
    ap.add_argument("--dry-run", action="store_true", help="Validate CSV without modifying DB")
    ap.add_argument("--rollback-batch", type=int, default=None, help="Rollback a specific batch ID")
    args = ap.parse_args()

    if args.rollback_batch is not None:
        return run_rollback(args.rollback_batch)
    if args.dry_run:
        return run_dry_run(args.csv)
    return run_import(args.csv)


if __name__ == "__main__":
    raise SystemExit(main())
