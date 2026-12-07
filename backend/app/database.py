import os
from urllib.parse import urlparse
from sqlalchemy import create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()


def normalize_database_url(raw_url: str | None) -> str:
    """Normalize DATABASE_URL for SQLite or PostgreSQL (psycopg2-binary)."""
    url = (raw_url or "").strip()
    if not url:
        return "sqlite:///./netanomics.db"
    if url.startswith("postgresql+psycopg://"):
        return "postgresql+psycopg2://" + url[len("postgresql+psycopg://"):]
    if url.startswith("postgres://"):
        return "postgresql+psycopg2://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg2://" + url[len("postgresql://"):]
    return url


def mask_database_url(url: str) -> str:
    """Return a safe display string without credentials."""
    if url.startswith("sqlite"):
        return url
    parsed = urlparse(url)
    host = parsed.hostname or "unknown-host"
    port = f":{parsed.port}" if parsed.port else ""
    db = parsed.path or ""
    return f"{parsed.scheme}://{host}{port}{db}"


DATABASE_URL = normalize_database_url(os.getenv("DATABASE_URL"))
IS_SQLITE = DATABASE_URL.startswith("sqlite")

engine_kwargs: dict = {}
if IS_SQLITE:
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    engine_kwargs["pool_pre_ping"] = True
    engine_kwargs["pool_recycle"] = 300

try:
    engine = create_engine(DATABASE_URL, **engine_kwargs)
except SQLAlchemyError as exc:
    safe_target = mask_database_url(DATABASE_URL)
    raise RuntimeError(f"Failed to initialize database engine for {safe_target}: {exc}") from exc

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()