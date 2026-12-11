
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from datetime import datetime
from app.db.database import Base


class Accident(Base):
    __tablename__ = "accidents"

    id = Column(Integer, primary_key=True, index=True)

    accident_type = Column(String(100), nullable=True)

    severity = Column(String(50), nullable=True)

    latitude = Column(Float, nullable=True)

    longitude = Column(Float, nullable=True)

    location = Column(String(255), nullable=True)

    accident_date = Column(DateTime, nullable=True)

    deaths = Column(Integer, default=0)

    injuries = Column(Integer, default=0)

    description = Column(Text, nullable=True)

    data_source = Column(String(255), nullable=True)

    verification_status = Column(
        String(50),
        default="unverified"
    )

    created_at = Column(DateTime, default=datetime.utcnow)
