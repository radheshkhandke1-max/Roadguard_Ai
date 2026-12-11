
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.services.accident_analytics import (
    get_accident_statistics,
    get_accidents_by_year,
    get_accidents_by_severity,
    get_accident_hotspots
)

router = APIRouter(
    prefix="/analytics",
    tags=["Accident Analytics"]
)


# Overall accident statistics
@router.get("/statistics")
def accident_statistics(
    db: Session = Depends(get_db)
):
    return get_accident_statistics(db)


# Accidents grouped by year
@router.get("/by-year")
def accidents_by_year(
    db: Session = Depends(get_db)
):
    return get_accidents_by_year(db)


# Accidents grouped by severity
@router.get("/by-severity")
def accidents_by_severity(
    db: Session = Depends(get_db)
):
    return get_accidents_by_severity(db)


# Accident hotspot locations
@router.get("/hotspots")
def accident_hotspots(
    min_accidents: int = Query(default=2, ge=1),
    db: Session = Depends(get_db)
):
    return get_accident_hotspots(
        db,
        min_accidents=min_accidents
    )
