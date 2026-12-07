"""
Safe, repeatable SQLite-to-PostgreSQL migration script for Project Nigrani.

- Dynamically determines table insertion order from SQLAlchemy Base.metadata.sorted_tables.
- Checks for any extra SQLite tables not registered in SQLAlchemy metadata.
- Preserves primary keys, foreign keys, timestamps, JSON fields, and Decimal values.
- Skips records that already exist in PostgreSQL (idempotent / repeatable).
- Synchronizes PostgreSQL serial/identity sequences after explicit ID insertion.
- Never modifies, overwrites, or deletes the source SQLite database.
- Never logs database credentials.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path
from typing import Any

from sqlalchemy import Enum as SAEnum, MetaData, create_engine, inspect, select, text
from sqlalchemy.exc import SQLAlchemyError

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, mask_database_url, normalize_database_url  # noqa: E402
from app.models import models  # noqa: E402,F401


def normalize_enum_value(col_type: Any, val: Any) -> Any:
    """Map SQLite enum string values (e.g. 'Current') to PostgreSQL enum labels (e.g. 'CURRENT')."""
    if val is None or not isinstance(col_type, SAEnum) or col_type.enum_class is None:
        return val
    enum_cls = col_type.enum_class
    if isinstance(val, enum_cls):
        return val.name
    sval = str(val)
    if sval in enum_cls.__members__:
        return sval
    for member in enum_cls:
        if str(member.value) == sval:
            return member.name
    return val
def get_sqlite_tables(sqlite_engine) -> set[str]:
    inspector = inspect(sqlite_engine)
    return {t for t in inspector.get_table_names() if not t.startswith("sqlite_")}


def sync_postgres_sequence(pg_conn, table_name: str, pk_cols: list[str]) -> None:
    if len(pk_cols) != 1:
        return
    pk_col = pk_cols[0]
    seq_sql = text(
        "SELECT pg_get_serial_sequence(:table_name, :col_name)"
    )
    seq_name = pg_conn.execute(
        seq_sql, {"table_name": table_name, "col_name": pk_col}
    ).scalar()
    if not seq_name:
        return
    max_id = pg_conn.execute(
        text(f'SELECT COALESCE(MAX("{pk_col}"), 1) FROM "{table_name}"')
    ).scalar()
    pg_conn.execute(
        text("SELECT setval(:seq_name, :max_id, true)"),
        {"seq_name": seq_name, "max_id": int(max_id or 1)},
    )


def migrate(sqlite_url: str, postgres_url: str | None, dry_run: bool = False) -> int:
    sqlite_norm = normalize_database_url(sqlite_url)
    if not sqlite_norm.startswith("sqlite"):
        print("[ERROR] --sqlite-url must be a SQLite URL.")
        return 1

    sqlite_engine = create_engine(sqlite_norm, connect_args={"check_same_thread": False})
    sorted_tables = list(Base.metadata.sorted_tables)
    model_table_names = {t.name for t in sorted_tables}
    sqlite_table_names = get_sqlite_tables(sqlite_engine)

    extra_tables = sorted(sqlite_table_names - model_table_names)
    if extra_tables:
        print(f"[WARNING] Found SQLite tables not in SQLAlchemy models: {extra_tables}")

    print(f"Source SQLite : {mask_database_url(sqlite_norm)}")
    print(f"Mode          : {'DRY-RUN (no writes)' if dry_run else 'LIVE MIGRATION'}")
    print("Table order   :", " -> ".join(t.name for t in sorted_tables))

    with sqlite_engine.connect() as s_conn:
        for table in sorted_tables:
            if table.name not in sqlite_table_names:
                print(f"  - {table.name}: not present in SQLite (0 rows)")
                continue
            count = s_conn.execute(text(f'SELECT COUNT(*) FROM "{table.name}"')).scalar() or 0
            print(f"  - {table.name}: {count} source rows")

    if dry_run:
        if postgres_url:
            pg_norm = normalize_database_url(postgres_url)
            print(f"Target PG     : {mask_database_url(pg_norm)} (not modified in dry-run)")
        print("[OK] Dry-run validation complete.")
        return 0

    if not postgres_url:
        print("[ERROR] --postgres-url (or DATABASE_URL env var) is required for live migration.")
        return 1

    pg_norm = normalize_database_url(postgres_url)
    if not pg_norm.startswith("postgresql"):
        print("[ERROR] Target URL must be a PostgreSQL URL.")
        return 1

    print(f"Target PG     : {mask_database_url(pg_norm)}")
    pg_engine = create_engine(pg_norm, pool_pre_ping=True, pool_recycle=300)

    try:
        Base.metadata.create_all(bind=pg_engine)
    except SQLAlchemyError as exc:
        print(f"[ERROR] Failed to connect/initialize PostgreSQL schema: {exc}")
        return 1

    pg_inspector = inspect(pg_engine)
    pg_tables = set(pg_inspector.get_table_names())
    pg_meta = MetaData()
    pg_meta.reflect(bind=pg_engine, only=[t.name for t in sorted_tables if t.name in pg_tables])

    with sqlite_engine.connect() as s_conn, pg_engine.begin() as p_conn:
        for table in sorted_tables:
            if table.name not in sqlite_table_names:
                continue
            if table.name not in pg_tables:
                print(f"[WARNING] Skipping {table.name}: missing in PostgreSQL.")
                continue

            pg_table = pg_meta.tables[table.name]
            pk_cols = [c.name for c in pg_table.primary_key.columns]
            common_cols = [c.name for c in table.columns if c.name in pg_table.c]

            rows = s_conn.execute(select(*[table.c[c] for c in common_cols])).mappings().all()
            if not rows:
                print(f"  - {table.name}: 0 rows to migrate")
                continue

            existing_keys: set[tuple[Any, ...]] = set()
            if pk_cols:
                existing_rows = p_conn.execute(select(*[pg_table.c[c] for c in pk_cols])).all()
                existing_keys = {tuple(r) for r in existing_rows}

            to_insert: list[dict[str, Any]] = []
            for row in rows:
                if pk_cols:
                    key = tuple(row[c] for c in pk_cols)
                    if key in existing_keys:
                        continue
                to_insert.append({
                    c: normalize_enum_value(table.c[c].type, row[c])
                    for c in common_cols
                })

            if to_insert:
                p_conn.execute(pg_table.insert(), to_insert)
                sync_postgres_sequence(p_conn, table.name, pk_cols)

            print(
                f"  - {table.name}: inserted {len(to_insert)}, skipped {len(rows) - len(to_insert)} existing"
            )

    print("[OK] Migration completed successfully.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Migrate Project Nigrani data from SQLite to PostgreSQL.")
    parser.add_argument(
        "--sqlite-url",
        default="sqlite:///./netanomics.db",
        help="Source SQLite URL (default: sqlite:///./netanomics.db)",
    )
    parser.add_argument(
        "--postgres-url",
        default=os.getenv("DATABASE_URL") if (os.getenv("DATABASE_URL") or "").startswith(("postgres://", "postgresql")) else None,
        help="Target PostgreSQL URL (defaults to DATABASE_URL env var if PostgreSQL)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate source tables and row counts without writing to PostgreSQL.",
    )
    args = parser.parse_args()
    return migrate(args.sqlite_url, args.postgres_url, dry_run=args.dry_run)


if __name__ == "__main__":
    raise SystemExit(main())
