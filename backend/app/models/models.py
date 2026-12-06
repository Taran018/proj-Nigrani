import enum
import datetime
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.database import Base

class TransparencyStatus(str, enum.Enum):
    CURRENT = "Current"
    OUTDATED = "Outdated"
    MISSING = "Missing"

class AISeverity(str, enum.Enum):
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"

# New table to store the evidence for each finding
class Evidence(Base):
    __tablename__ = "evidence"
    id = Column(Integer, primary_key=True)
    insight_id = Column(Integer, ForeignKey("ai_insights.id", ondelete="CASCADE"))
    project_id = Column(Integer, ForeignKey("projects.id"))
    reasoning = Column(Text) # The AI's explanation for why this is evidence

class Constituency(Base):
    __tablename__ = "constituencies"
    id = Column(Integer, primary_key=True, index=True)
    mp_name = Column(String, index=True)
    constituency_name = Column(String, unique=True, index=True)
    state = Column(String, index=True)
    transparency_status = Column(Enum(TransparencyStatus), default=TransparencyStatus.MISSING)
    last_report_date = Column(Date, nullable=True)
    mp_email = Column(String, nullable=True)
    mp_image_url = Column(String, nullable=True)
    projects = relationship("Project", back_populates="constituency", cascade="all, delete-orphan")
    ai_insights = relationship("AIInsight", back_populates="constituency", cascade="all, delete-orphan")

class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    constituency_id = Column(Integer, ForeignKey("constituencies.id"))
    project_description = Column(Text)
    allocated_amount = Column(Float)
    expenditure_date = Column(Date, nullable=True)
    location = Column(String)
    contractor_ngo_name = Column(String, index=True)
    category = Column(String, index=True)
    constituency = relationship("Constituency", back_populates="projects")
    evidence_pieces = relationship("Evidence", backref="project")

class AIInsight(Base):
    __tablename__ = "ai_insights"
    id = Column(Integer, primary_key=True, index=True)
    constituency_id = Column(Integer, ForeignKey("constituencies.id"))
    title = Column(String)
    finding = Column(Text)
    severity = Column(Enum(AISeverity))
    constituency = relationship("Constituency", back_populates="ai_insights")
    evidence_pieces = relationship("Evidence", backref="insight", cascade="all, delete-orphan")


class DataImportBatch(Base):
    """Tracks every MPLADS dataset import run for versioning, auditing, and rollback."""

    __tablename__ = "data_import_batches"
    id = Column(Integer, primary_key=True, index=True)
    dataset_name = Column(String(255), nullable=False)
    source_url = Column(Text, nullable=False)
    parliamentary_term = Column(String(64), nullable=False)
    lok_sabha_number = Column(Integer, nullable=False, index=True)
    reporting_period_start = Column(Date, nullable=True)
    reporting_period_end = Column(Date, nullable=True)
    extraction_date = Column(Date, nullable=False)
    imported_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.datetime.now(datetime.timezone.utc))
    verification_status = Column(String(64), nullable=False)
    source_file_sha256 = Column(String(64), nullable=True)
    rows_read = Column(Integer, nullable=False, default=0)
    summary_rows_excluded = Column(Integer, nullable=False, default=0)
    rows_inserted = Column(Integer, nullable=False, default=0)
    rows_skipped_duplicate = Column(Integer, nullable=False, default=0)
    status = Column(String(32), nullable=False, default="completed")
    notes = Column(Text, nullable=True)

    works = relationship("MpladsWork", back_populates="import_batch")


class ConstituencyAlias(Base):
    """Maps portal constituency IDs/names and URL slugs to canonical constituencies."""

    __tablename__ = "constituency_aliases"
    id = Column(Integer, primary_key=True, index=True)
    constituency_id = Column(Integer, ForeignKey("constituencies.id"), nullable=True, index=True)
    portal_state_id = Column(String(16), nullable=False)
    portal_constituency_id = Column(String(16), nullable=False)
    portal_constituency_name = Column(String(128), nullable=False)
    canonical_name = Column(String(128), nullable=False)
    url_slug = Column(String(128), nullable=False, index=True)
    match_type = Column(String(64), nullable=False)
    is_target_scope = Column(Boolean, nullable=False, default=False)

    __table_args__ = (
        UniqueConstraint("portal_state_id", "portal_constituency_id", name="uq_alias_portal_state_const"),
    )

    works = relationship("MpladsWork", back_populates="constituency_alias")


class ImplementingAgency(Base):
    """Normalized IDA_NAME registry without assuming private contractor status."""

    __tablename__ = "implementing_agencies"
    id = Column(Integer, primary_key=True, index=True)
    raw_name = Column(String(512), nullable=False, unique=True)
    normalized_name = Column(String(512), nullable=False, index=True)
    agency_classification = Column(String(64), nullable=False, default="unclassified_ida")
    state_name = Column(String(64), nullable=True)

    works = relationship("MpladsWork", back_populates="implementing_agency")


class MpladsWork(Base):
    """Work-level MPLADS records (excludes aggregate Total_Amt summary rows)."""

    __tablename__ = "mplads_works"
    id = Column(Integer, primary_key=True, index=True)
    import_batch_id = Column(Integer, ForeignKey("data_import_batches.id"), nullable=False, index=True)
    constituency_id = Column(Integer, ForeignKey("constituencies.id"), nullable=True, index=True)
    constituency_alias_id = Column(Integer, ForeignKey("constituency_aliases.id"), nullable=False, index=True)
    implementing_agency_id = Column(Integer, ForeignKey("implementing_agencies.id"), nullable=True, index=True)

    lok_sabha_number = Column(Integer, nullable=False, index=True)
    tenure_id = Column(String(16), nullable=False)
    tenure_label = Column(String(64), nullable=False)
    house = Column(String(32), nullable=False)
    source_state_id = Column(String(16), nullable=False)
    source_state_name = Column(String(64), nullable=False)
    source_constituency_id = Column(String(16), nullable=False, index=True)
    source_constituency_name = Column(String(128), nullable=False)

    mp_id = Column(String(32), nullable=False, index=True)
    mp_name = Column(String(255), nullable=False, index=True)
    source_work_id = Column(String(64), nullable=True, index=True)
    source_recommendation_dtl_id = Column(String(64), nullable=True, index=True)
    source_record_id = Column(String(64), nullable=False)
    tile_label = Column(String(64), nullable=False, index=True)
    work_status = Column(String(32), nullable=False, index=True)
    file_status = Column(String(32), nullable=True)
    activity_name = Column(Text, nullable=True)
    work_category = Column(String(128), nullable=True)
    work_description = Column(Text, nullable=False)
    letter_no = Column(String(128), nullable=True)
    ida_name_raw = Column(String(512), nullable=True)

    recommendation_date = Column(Date, nullable=True, index=True)
    actual_end_date = Column(Date, nullable=True, index=True)

    recommended_amount_inr = Column(Numeric(14, 2), nullable=True)
    sanctioned_amount_inr = Column(Numeric(14, 2), nullable=True)
    released_amount_inr = Column(Numeric(14, 2), nullable=True)
    actual_amount_inr = Column(Numeric(14, 2), nullable=True)
    original_currency = Column(String(16), nullable=False, default="INR")

    original_dataset_name = Column(String(255), nullable=False)
    original_source_url = Column(Text, nullable=False)
    extraction_date = Column(Date, nullable=False)
    verification_status = Column(String(64), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.datetime.now(datetime.timezone.utc))

    __table_args__ = (
        UniqueConstraint(
            "lok_sabha_number",
            "source_constituency_id",
            "tile_label",
            "source_record_id",
            name="uq_mplads_work_stage",
        ),
        CheckConstraint("recommended_amount_inr IS NULL OR recommended_amount_inr >= 0", name="ck_mplads_rec_nonneg"),
        CheckConstraint("actual_amount_inr IS NULL OR actual_amount_inr >= 0", name="ck_mplads_act_nonneg"),
        CheckConstraint("released_amount_inr IS NULL OR released_amount_inr >= 0", name="ck_mplads_rel_nonneg"),
        Index("ix_mplads_const_term_status", "constituency_id", "lok_sabha_number", "work_status"),
        Index("ix_mplads_mp_term", "mp_id", "lok_sabha_number"),
        Index("ix_mplads_dates", "recommendation_date", "actual_end_date"),
    )

    import_batch = relationship("DataImportBatch", back_populates="works")
    constituency_alias = relationship("ConstituencyAlias", back_populates="works")
    implementing_agency = relationship("ImplementingAgency", back_populates="works")


class Mplads16FundSummary(Base):
    """16th Lok Sabha (2014-2019) MP/Constituency-wise GoI Release & Fund Summary (as on 21/08/2022)."""

    __tablename__ = "mplads_16ls_fund_summaries"
    id = Column(Integer, primary_key=True, index=True)
    import_batch_id = Column(Integer, ForeignKey("data_import_batches.id"), nullable=False, index=True)
    constituency_id = Column(Integer, ForeignKey("constituencies.id"), nullable=True, index=True)
    constituency_alias_id = Column(Integer, ForeignKey("constituency_aliases.id"), nullable=True, index=True)

    lok_sabha_number = Column(Integer, nullable=False, default=16, index=True)
    data_source_type = Column(String(32), nullable=False, default="historical_import")
    state = Column(String(64), nullable=False)
    source_sno = Column(Integer, nullable=False)
    mp_name = Column(String(255), nullable=False, index=True)
    source_constituency = Column(String(128), nullable=False, index=True)
    district = Column(String(128), nullable=True)

    total_entitlement_inr = Column(Numeric(14, 2), nullable=True)
    total_goi_release_inr = Column(Numeric(14, 2), nullable=True)
    release_pending_inr = Column(Numeric(14, 2), nullable=True)
    unsanctioned_balance_inr = Column(Numeric(14, 2), nullable=True)
    unspent_balance_inr = Column(Numeric(14, 2), nullable=True)

    last_inst_number = Column(String(16), nullable=True)
    last_inst_year = Column(String(32), nullable=True)
    last_release_date = Column(Date, nullable=True)
    last_rel_amount_inr = Column(Numeric(14, 2), nullable=True)
    pending_installments = Column(Text, nullable=True)
    reasons_for_not_rel = Column(Text, nullable=True)

    ls_start_year = Column(Integer, nullable=False, default=2014)
    ls_end_year = Column(Integer, nullable=False, default=2019)
    as_on_date = Column(Date, nullable=False, default=lambda: datetime.date(2022, 8, 21))
    original_dataset_name = Column(String(255), nullable=False)
    verification_status = Column(String(64), nullable=False, default="historical_import_mospi_summary")

    __table_args__ = (
        UniqueConstraint("lok_sabha_number", "source_sno", name="uq_mplads16_ls_sno"),
    )