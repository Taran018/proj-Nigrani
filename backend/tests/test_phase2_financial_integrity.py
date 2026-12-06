import sqlite3
import sys
from decimal import Decimal
from pathlib import Path
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app

client = TestClient(app)


def test_phase2_four_constituencies_match_sqlite_decimal():
    conn = sqlite3.connect(BACKEND_DIR / "netanomics.db")
    cur = conn.cursor()

    for slug in ["bangalore-central", "bagalkot", "bellary-st", "hassan"]:
        res = client.get(f"/api/v2/dashboard/{slug}?term=17")
        assert res.status_code == 200
        d = res.json()
        fin = d["financial_summary"]
        assert fin["released_total_inr"] is None

        rows = cur.execute(
            "SELECT w.work_status, w.recommended_amount_inr, w.actual_amount_inr "
            "FROM mplads_works w JOIN constituency_aliases a ON w.constituency_alias_id=a.id "
            "WHERE a.url_slug=? AND w.lok_sabha_number=17",
            (slug,),
        ).fetchall()

        rec_sum = sum((Decimal(str(r[1])) for r in rows if r[0] == "recommended" and r[1] is not None), Decimal("0.00"))
        sanc_sum = sum((Decimal(str(r[1])) for r in rows if r[0] == "sanctioned" and r[1] is not None), Decimal("0.00"))
        act_vals = [Decimal(str(r[2])) for r in rows if r[0] == "completed" and r[2] is not None]
        act_sum = sum(act_vals, Decimal("0.00")) if act_vals else None

        assert fin["recommended_total_inr"] == float(rec_sum.quantize(Decimal("0.01")))
        assert fin["sanctioned_total_inr"] == float(sanc_sum.quantize(Decimal("0.01")))
        if act_sum is None:
            assert fin["actual_completed_expenditure_inr"] is None
        else:
            assert fin["actual_completed_expenditure_inr"] == float(act_sum.quantize(Decimal("0.01")))

    conn.close()


def test_phase2_no_summary_leakage_and_no_duplicates():
    conn = sqlite3.connect(BACKEND_DIR / "netanomics.db")
    cur = conn.cursor()
    total = cur.execute("SELECT count(*) FROM mplads_works").fetchone()[0]
    blank_desc = cur.execute("SELECT count(*) FROM mplads_works WHERE work_description IS NULL OR work_description=''").fetchone()[0]
    rel_notnull = cur.execute("SELECT count(*) FROM mplads_works WHERE released_amount_inr IS NOT NULL").fetchone()[0]
    dups = cur.execute(
        "SELECT count(*) FROM (SELECT lok_sabha_number, source_constituency_id, tile_label, source_record_id, count(*) c "
        "FROM mplads_works GROUP BY 1,2,3,4 HAVING c > 1)"
    ).fetchone()[0]
    conn.close()

    assert total == 5597
    assert blank_desc == 0
    assert rel_notnull == 0
    assert dups == 0
