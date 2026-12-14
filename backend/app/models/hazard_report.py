
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    DateTime,
    ForeignKey,
)

from app.db.database import Base


class HazardReport(Base):
    __tablename__ = "hazard_reports"

    id = Column(Integer, primary_key=True, index=True)

    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)

    # GPS or manually selected location
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location_text = Column(String(500), nullable=True)

    # Optional uploaded photograph reference
    photo_path = Column(String(500), nullable=True)

    # User who submitted the report
    reporter_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    # Pending, Verified, Resolved, or Rejected
    status = Column(String(30), default="Pending", nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )
