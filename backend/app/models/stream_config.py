
from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
)

from app.db.database import Base


class StreamConfig(Base):
    __tablename__ = "sightline_stream_configs"

    id = Column(Integer, primary_key=True, index=True)

    # One stream configuration per registered camera
    camera_id = Column(
        Integer,
        ForeignKey("sightline_cameras.id"),
        unique=True,
        nullable=False,
        index=True,
    )

    # Supported source types
    stream_type = Column(
        String(20),
        nullable=False,
    )

    # Entire stream URL is encrypted before database storage.
    # Never return this field through public API responses.
    encrypted_url = Column(
        Text,
        nullable=False,
    )

    is_enabled = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )
