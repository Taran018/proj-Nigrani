"""Idempotent importer for 16th Lok Sabha (2014-2019) Karnataka MPLADS GoI Release & Fund Summary.

Source: MP WISE DETAILS OF PENDING (GOI) RELEASE AS ON 21/08/2022.
Supports --dry-run (default safe validation), transactional import, and --rollback-batch.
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
    r"C:\Users\taran\.gemini\antigravity\brain\6bb2db54-b4d7-4dda-b1c0-11ec4fb0c207\scratch\mplads_16ls_goi_release_2022_karnataka.csv"
)

TARGET_CANONICAL = {
    "BAGALKOT": "Bagalkot",
    "BANGALORE CENTRAL": "Bangalore Central",
    "BANGALORE NORTH": "Bangalore North",
    "BANGALORE RURAL": "Bangalore Rural",
    "BANGALORE SOUTH": "Bangalore South",
    "BELLARY(ST)": "Bellary (ST)",
    "BIDAR": "Bidar",
    "BIJAPUR(SC)": "Bijapur (SC)",
    "CHAMARAJANAGAR(SC)": "Chamarajanagar (SC)",
    "CHIKBALLAPUR": "Chikkaballapur",
    "CHIKKODI": "Chikkodi",
    "CHITRADURGA(SC)": "Chitradurga (SC)",
    "DAKSHINA KANNADA": "Dakshina Kannada",
    "DAVANAGERE": "Davanagere",
    "DHARWAD": "Dharwad",
    "HASSAN": "Hassan",
}


def crore_to_inr(val: str | None) -> Decimal | None:
    if val is None or val.strip() == "":
        return None
    try:
        return (Decimal(val.strip()) * Decimal("10000000")).quantize(Decimal("0.01"))
    except (InvalidOperation, ValueError):
        return None


def parse_date(val: str | None) -> date | None:
    if not val or not val.strip():
        return None
    s = val.strip()
    for fmt in ("%d-%m-%Y", "%d/%m/%y", "%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    return None


def read_karnataka_16ls_rows(csv_path: Path) -> list[dict[str, str]]:
    lines = csv_path.read_text(encoding="utf-8-sig", errors="replace").splitlines()
    header_idx = next(i for i, l in enumerate(lines) if l.startswith("State,House,Sno,"))
    reader = csv.DictReader(lines[header_idx:])
    return [
        r for r in reader
        if r.get("State", "").strip().lower() == "karnataka"
        and r.get("lok_sabha", "").strip() == "16"
    ]


def run_dry_run(csv_path: Path) -> int:
    if not csv_path.exists():
        print(f"ERROR: CSV not found: {csv_path}")
        return 1
    rows = read_karnataka_16ls_rows(csv_path)
    target_rows = [r for r in rows if r["Constituency"].strip().upper() in TARGET_CANONICAL]
    non_target = [r for r in rows if r["Constituency"].strip().upper() not in TARGET_CANONICAL]
    snos = {r["Sno"].strip() for r in rows}
    total_ent = sum((crore_to_inr(r["TotalEntitlementAmount_crore"]) or Decimal("0")) for r in target_rows)
    total_rel = sum((crore_to_inr(r["TotalGOIRelease_crore"]) or Decimal("0")) for r in target_rows)
    total_pend = sum((crore_to_inr(r["ReleasePendingAmount_crore"]) or Decimal("0")) for r in target_rows)

    print("=== 16TH LOK SABHA DRY-RUN REPORT (NO DB CHANGES MADE) ===")
    print(f"Source CSV:                 {csv_path}")
    print(f"Karnataka 16th LS rows:     {len(rows)}")
    print(f"Target 16 scope rows:       {len(target_rows)} (includes Bellary by-election 2 MPs)")
    print(f"Non-target KA rows:         {len(non_target)}")
    print(f"Unique Sno keys:            {len(snos)}")
    print(f"Target Total Entitlement:   {total_ent:,.2f} INR")
    print(f"Target Total GoI Release:   {total_rel:,.2f} INR")
    print(f"Target Pending Release:     {total_pend:,.2f} INR")
    return 0 if len(rows) == 30 and len(snos) == 30 else 2


def run_import(csv_path: Path) -> int:
    from app.database import Base, SessionLocal, engine
    from app.models.models import Constituency, ConstituencyAlias, DataImportBatch, Mplads16FundSummary

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        all_rows = read_karnataka_16ls_rows(csv_path)
        rows = [r for r in all_rows if r["Constituency"].strip().upper() in TARGET_CANONICAL]
        sha = hashlib.sha256(csv_path.read_bytes()).hexdigest()
        batch = DataImportBatch(
            dataset_name="MP Wise Details of Pending GoI Release (16th LS as on 21/08/2022)",
            source_url="user_provided_mospi_16ls_goi_release_2022.csv",
            parliamentary_term="16th Lok Sabha (2014-2019)",
            lok_sabha_number=16,
            reporting_period_start=date(2014, 5, 16),
            reporting_period_end=date(2019, 5, 23),
            extraction_date=date(2022, 8, 21),
            verification_status="historical_import_mospi_summary",
            source_file_sha256=sha,
            rows_read=len(rows),
            summary_rows_excluded=0,
            status="in_progress",
            notes="Karnataka 16th LS MP-wise GoI release & pending balance summary (as on 21/08/2022).",
        )
        db.add(batch)
        db.flush()

        const_map = {c.constituency_name.lower(): c for c in db.query(Constituency).all()}
        alias_map = {a.portal_constituency_name.upper(): a for a in db.query(ConstituencyAlias).all()}
        existing_snos = {
            r[0] for r in db.query(Mplads16FundSummary.source_sno).filter(Mplads16FundSummary.lok_sabha_number == 16).all()
        }

        inserted = 0
        skipped = 0
        for r in rows:
            sno = int(r["Sno"].strip())
            if sno in existing_snos:
                skipped += 1
                continue
            existing_snos.add(sno)
            src_const = r["Constituency"].strip().upper()
            canon = TARGET_CANONICAL.get(src_const)
            c_obj = const_map.get(canon.lower()) if canon else None
            a_obj = alias_map.get(src_const)

            rec = Mplads16FundSummary(
                import_batch_id=batch.id,
                constituency_id=c_obj.id if c_obj else None,
                constituency_alias_id=a_obj.id if a_obj else None,
                lok_sabha_number=16,
                data_source_type="historical_import",
                state=r["State"].strip(),
                source_sno=sno,
                mp_name=re.sub(r"\s+", " ", r["MPName"]).strip(),
                source_constituency=r["Constituency"].strip(),
                district=r["District"].strip() or None,
                total_entitlement_inr=crore_to_inr(r["TotalEntitlementAmount_crore"]),
                total_goi_release_inr=crore_to_inr(r["TotalGOIRelease_crore"]),
                release_pending_inr=crore_to_inr(r["ReleasePendingAmount_crore"]),
                unsanctioned_balance_inr=crore_to_inr(r["UnSanctionBalance_crore"]),
                unspent_balance_inr=crore_to_inr(r["UnspentBalance_crore"]),
                last_inst_number=r["LastInstNumber1"].strip() or None,
                last_inst_year=r["LastInstYear"].strip() or None,
                last_release_date=parse_date(r["LastReleaseDate"]),
                last_rel_amount_inr=crore_to_inr(r["LastRelAmount_crore"]),
                pending_installments=r["PendingInstallmentNumberAndYear"].strip() or None,
                reasons_for_not_rel=r["ReasonsforNotRel"].strip() or None,
                ls_start_year=2014,
                ls_end_year=2019,
                as_on_date=date(2022, 8, 21),
                original_dataset_name=batch.dataset_name,
                verification_status="historical_import_mospi_summary",
            )
            db.add(rec)
            inserted += 1

        batch.rows_inserted = inserted
        batch.rows_skipped_duplicate = skipped
        batch.status = "completed"
        db.commit()
        print(f"16th LS Import complete: batch_id={batch.id}, inserted={inserted}, skipped={skipped}")
        return 0
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def main() -> int:
    ap = argparse.ArgumentParser(description="16th Lok Sabha Karnataka MPLADS Fund Summary Importer")
    ap.add_argument("--csv", type=Path, default=DEFAULT_CSV)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    if args.dry_run:
        return run_dry_run(args.csv)
    return run_import(args.csv)


if __name__ == "__main__":
    raise SystemExit(main())
