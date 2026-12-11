
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.models import AccidentStatistics

router = APIRouter(
    prefix="/statistics",
    tags=["Accident Statistics"]
)

# Exclude national aggregate row from state-level calculations
def state_records(db):
    return db.query(AccidentStatistics).filter(
        AccidentStatistics.state != "All India"
    )


# 1. Overall statistics
@router.get("/overview")
def statistics_overview(db: Session = Depends(get_db)):

    query = state_records(db)

    total_records = query.count()

    available_records = query.filter(
        AccidentStatistics.accidents.isnot(None)
    ).count()

    total_accidents = query.with_entities(
        func.sum(AccidentStatistics.accidents)
    ).scalar() or 0

    total_states = query.with_entities(
        func.count(func.distinct(AccidentStatistics.state))
    ).scalar() or 0

    years = [
        row[0]
        for row in db.query(
            AccidentStatistics.year
        ).distinct().order_by(AccidentStatistics.year).all()
    ]

    return {
        "total_records": total_records,
        "available_records": available_records,
        "total_accidents": total_accidents,
        "total_states": total_states,
        "years": years
    }


# 2. Accidents by year
@router.get("/by-year")
def statistics_by_year(db: Session = Depends(get_db)):

    results = (
        state_records(db)
        .with_entities(
            AccidentStatistics.year,
            func.sum(AccidentStatistics.accidents).label("total_accidents"),
            func.count(AccidentStatistics.accidents).label("available_records")
        )
        .group_by(AccidentStatistics.year)
        .order_by(AccidentStatistics.year)
        .all()
    )

    return [
        {
            "year": row.year,
            "total_accidents": row.total_accidents or 0,
            "available_records": row.available_records
        }
        for row in results
    ]


# 3. Accidents by state
@router.get("/by-state")
def statistics_by_state(
    year: int = Query(default=2024, ge=2020, le=2024),
    db: Session = Depends(get_db)
):

    results = (
        state_records(db)
        .filter(
            AccidentStatistics.year == year,
            AccidentStatistics.accidents.isnot(None)
        )
        .order_by(AccidentStatistics.accidents.desc())
        .all()
    )

    return [
        {
            "state": row.state,
            "year": year,
            "accidents": row.accidents,
            "ranking": row.ranking
        }
        for row in results
    ]


# 4. Top accident-prone states
@router.get("/top-states")
def top_accident_states(
    year: int = Query(default=2024, ge=2020, le=2024),
    limit: int = Query(default=10, ge=1, le=36),
    db: Session = Depends(get_db)
):

    results = (
        state_records(db)
        .filter(
            AccidentStatistics.year == year,
            AccidentStatistics.accidents.isnot(None)
        )
        .order_by(AccidentStatistics.accidents.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "state": row.state,
            "year": year,
            "accidents": row.accidents,
            "ranking": row.ranking
        }
        for row in results
    ]
