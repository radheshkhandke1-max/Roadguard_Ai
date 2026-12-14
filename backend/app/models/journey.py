
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    Text,
    Index,
)

from app.db.database import Base


class Journey(Base):
    __tablename__ = "journeys"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Origin
    origin_name = Column(String(255), nullable=False)
    origin_latitude = Column(Float, nullable=False)
    origin_longitude = Column(Float, nullable=False)

    # Destination
    destination_name = Column(String(255), nullable=False)
    destination_latitude = Column(Float, nullable=False)
    destination_longitude = Column(Float, nullable=False)

    # Planned route
    route_geometry = Column(Text, nullable=True)

    # Journey status
    status = Column(
        String(20),
        nullable=False,
        default="active",
        index=True,
    )

    # Journey timing
    started_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )
    ended_at = Column(DateTime, nullable=True)

    # Pause and resume tracking
    paused_at = Column(DateTime, nullable=True)

    total_paused_seconds = Column(
        Float,
        nullable=False,
        default=0.0,
    )

    last_resumed_at = Column(DateTime, nullable=True)

    # Distance in metres
    distance_travelled_m = Column(
        Float,
        nullable=False,
        default=0.0,
    )

    planned_distance_m = Column(Float, nullable=True)

    # Active duration excluding paused time
    duration_seconds = Column(
        Float,
        nullable=False,
        default=0.0,
    )

    created_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )

    updated_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )


class JourneyPoint(Base):
    __tablename__ = "journey_points"

    id = Column(Integer, primary_key=True, index=True)

    journey_id = Column(
        Integer,
        ForeignKey("journeys.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    # GPS accuracy in metres
    accuracy_m = Column(Float, nullable=True)

    # GPS speed in metres per second
    speed_mps = Column(Float, nullable=True)

    recorded_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )


Index(
    "ix_journey_points_journey_recorded",
    JourneyPoint.journey_id,
    JourneyPoint.recorded_at,
)
