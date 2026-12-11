
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime
from app.db.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)

    file_name = Column(String(255), nullable=False)

    file_path = Column(String(500), nullable=True)

    status = Column(String(50), default="uploaded")

    uploaded_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    uploaded_at = Column(DateTime, default=datetime.utcnow)
