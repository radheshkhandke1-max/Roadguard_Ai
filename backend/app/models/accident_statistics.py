
from sqlalchemy import Column, Integer, String, UniqueConstraint

from app.db.database import Base


class AccidentStatistics(Base):

    __tablename__ = "accident_statistics"

    id = Column(Integer, primary_key=True, index=True)

    state = Column(String(100), nullable=False, index=True)

    year = Column(Integer, nullable=False, index=True)

    accidents = Column(Integer, nullable=True)

    ranking = Column(Integer, nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "state",
            "year",
            name="uq_state_year"
        ),
    )
