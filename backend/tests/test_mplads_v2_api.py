import sqlite3
import sys
from pathlib import Path
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app

client = TestClient(app)

EXPECTED_NOTICE = (
    "MPLADS work records shown here are based on available 17th Lok Sabha data, "
    "covering recommendations recorded between 21 June 2023 and 16 March 2024. "
    "This dataset does not represent the complete 2019–2024 parliamentary term."
)


def test_v2_constituencies_returns_16_target():
    res = client.get("/api/v2/constituencies?term=17")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 16
    for item in data:
        assert item["lok_sabha_number"] == 17
        assert item["verification_status"] == "third_party_unverified_portal_scrape"
        assert item["data_coverage_notice"] == EXPECTED_NOTICE
        assert item["financial_summary"]["released_total_inr"] is None


def test_v2_dashboard_valid_constituency():
    res = client.get("/api/v2/dashboard/bagalkot?term=17")
    assert res.status_code == 200
    d = res.json()
    assert d["constituency_name"] == "Bagalkot"
    assert d["url_slug"] == "bagalkot"
    assert "Parvatagouda" in d["mp_name"]
    assert d["financial_summary"]["released_total_inr"] is None
    assert d["verification_status"] == "third_party_unverified_portal_scrape"
    assert d["data_coverage_notice"] == EXPECTED_NOTICE
    assert len(d["works"]) > 0
    for agency in d["implementing_agencies"]:
        assert agency["agency_classification"] == "unclassified_ida"


def test_v2_dashboard_unknown_slug_returns_404():
    res = client.get("/api/v2/dashboard/non-existent-slug?term=17")
    assert res.status_code == 404


def test_v2_invalid_term_returns_400():
    r1 = client.get("/api/v2/constituencies?term=16")
    r2 = client.get("/api/v2/dashboard/bagalkot?term=16")
    assert r1.status_code == 400
    assert r2.status_code == 400


def test_v2_financial_totals_match_direct_db():
    conn = sqlite3.connect(BACKEND_DIR / "netanomics.db")
    cur = conn.cursor()
    db_rec = cur.execute(
        "SELECT sum(recommended_amount_inr) FROM mplads_works w JOIN constituency_aliases a ON w.constituency_alias_id=a.id WHERE a.url_slug='bagalkot' AND w.work_status='recommended'"
    ).fetchone()[0]
    db_sanc = cur.execute(
        "SELECT sum(recommended_amount_inr) FROM mplads_works w JOIN constituency_aliases a ON w.constituency_alias_id=a.id WHERE a.url_slug='bagalkot' AND w.work_status='sanctioned'"
    ).fetchone()[0]
    db_act = cur.execute(
        "SELECT sum(actual_amount_inr) FROM mplads_works w JOIN constituency_aliases a ON w.constituency_alias_id=a.id WHERE a.url_slug='bagalkot' AND w.work_status='completed'"
    ).fetchone()[0]
    conn.close()

    res = client.get("/api/v2/dashboard/bagalkot?term=17").json()
    fin = res["financial_summary"]
    assert fin["recommended_total_inr"] == float(db_rec)
    assert fin["sanctioned_total_inr"] == float(db_sanc)
    assert fin["actual_completed_expenditure_inr"] == float(db_act)
    assert fin["released_total_inr"] is None


def test_v1_endpoints_unchanged_and_demo_isolated():
    v1_list = client.get("/api/v1/constituencies")
    assert v1_list.status_code == 200
    assert len(v1_list.json()) == 16

    v1_dash = client.get("/api/v1/dashboard/Bagalkot")
    assert v1_dash.status_code == 200
    d1 = v1_dash.json()
    assert d1["total_projects"] == 10
    assert d1["total_expenditure"] == 219300000.0
    assert d1["mp_name"] == "P. C. Gaddigoudar"
