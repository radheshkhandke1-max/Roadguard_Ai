
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from datetime import datetime

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)

    email = Column(
        String(150),
        unique=True,
        index=True,
        nullable=False
    )

    mobile_number = Column(
        String(15),
        unique=True,
        nullable=True
    )

    hashed_password = Column(
        String(255),
        nullable=False
    )

    is_active = Column(Boolean, default=True)

    # RoadGuard administrator permission
    is_admin = Column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )
