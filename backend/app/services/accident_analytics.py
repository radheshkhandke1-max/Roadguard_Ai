
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.models.accident import Accident


# Fetch accident records
def get_accident_dataframe(db: Session) -> list:

    accidents = db.query(Accident).all()

    return [
        {
            "id": accident.id,
            "accident_type": accident.accident_type,
            "severity": accident.severity,
            "latitude": accident.latitude,
            "longitude": accident.longitude,
            "location": accident.location,
            "accident_date": accident.accident_date,
            "deaths": accident.deaths or 0,
            "injuries": accident.injuries or 0,
        }
        for accident in accidents
    ]


# Calculate overall accident statistics
def get_accident_statistics(db: Session) -> dict:

    records = get_accident_dataframe(db)

    severity_counts = {
        "high": 0,
        "medium": 0,
        "low": 0
    }

    for record in records:
        severity = (record["severity"] or "").strip().lower()

        if severity in severity_counts:
            severity_counts[severity] += 1

    return {
        "total_accidents": len(records),
        "total_deaths": sum(r["deaths"] for r in records),
        "total_injuries": sum(r["injuries"] for r in records),
        "high_severity_accidents": severity_counts["high"],
        "medium_severity_accidents": severity_counts["medium"],
        "low_severity_accidents": severity_counts["low"],
        "accidents_with_location": sum(
            1 for r in records
            if r["latitude"] is not None
            and r["longitude"] is not None
        )
    }


# Analyse accidents by year
def get_accidents_by_year(db: Session) -> list:

    results = (
        db.query(
            extract("year", Accident.accident_date).label("year"),
            func.count(Accident.id).label("total_accidents")
        )
        .filter(Accident.accident_date.isnot(None))
        .group_by(extract("year", Accident.accident_date))
        .order_by(extract("year", Accident.accident_date))
        .all()
    )

    return [
        {
            "year": int(year),
            "total_accidents": total
        }
        for year, total in results
    ]


# Analyse accidents by severity
def get_accidents_by_severity(db: Session) -> list:

    results = (
        db.query(
            Accident.severity,
            func.count(Accident.id).label("total_accidents")
        )
        .group_by(Accident.severity)
        .all()
    )

    return [
        {
            "severity": severity or "Unknown",
            "total_accidents": total
        }
        for severity, total in results
    ]


# Identify accident hotspots
def get_accident_hotspots(
    db: Session,
    min_accidents: int = 2
) -> list:

    accidents = db.query(Accident).filter(
        Accident.latitude.isnot(None),
        Accident.longitude.isnot(None)
    ).all()

    groups = {}

    for accident in accidents:

        if not (
            -90 <= accident.latitude <= 90
            and -180 <= accident.longitude <= 180
        ):
            continue

        latitude = round(accident.latitude, 3)
        longitude = round(accident.longitude, 3)

        key = (latitude, longitude)

        if key not in groups:
            groups[key] = {
                "latitude": latitude,
                "longitude": longitude,
                "total_accidents": 0,
                "total_deaths": 0,
                "total_injuries": 0,
                "location": accident.location
            }

        groups[key]["total_accidents"] += 1
        groups[key]["total_deaths"] += accident.deaths or 0
        groups[key]["total_injuries"] += accident.injuries or 0

    hotspots = [
        group for group in groups.values()
        if group["total_accidents"] >= min_accidents
    ]

    return sorted(
        hotspots,
        key=lambda item: item["total_accidents"],
        reverse=True
    )
