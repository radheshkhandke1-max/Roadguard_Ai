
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


class Camera(Base):
    __tablename__ = "sightline_cameras"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(150), nullable=False)
    camera_code = Column(String(100), unique=True, index=True, nullable=False)

    intersection_id = Column(
        Integer,
        ForeignKey("intersections.id"),
        nullable=False,
        index=True,
    )

    owner_name = Column(String(150), nullable=False)
    owner_contact = Column(String(100), nullable=True)

    coverage_description = Column(Text, nullable=True)
    direction = Column(String(100), nullable=True)

    permission_status = Column(
        String(30),
        default="pending",
        nullable=False,
    )

    connection_status = Column(
        String(30),
        default="unknown",
        nullable=False,
    )

    connection_type = Column(
        String(30),
        default="uploaded",
        nullable=False,
    )

    is_active = Column(Boolean, default=True, nullable=False)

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
