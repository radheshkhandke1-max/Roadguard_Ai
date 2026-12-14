
from datetime import datetime, timezone
from math import radians, sin, cos, sqrt, atan2

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.journey import Journey, JourneyPoint
from app.schemas.journey import JourneyPointCreate


def normalize_datetime(value: datetime) -> datetime:
    """
    Convert timezone-aware datetimes to naive UTC.

    SQLite stores the journey timestamps as naive UTC datetimes.
    This prevents errors when the browser sends timezone-aware GPS times.
    """

    if value.tzinfo is not None:
        value = value.astimezone(timezone.utc).replace(tzinfo=None)

    return value


def calculate_distance_m(
    latitude1: float,
    longitude1: float,
    latitude2: float,
    longitude2: float
) -> float:
    """Calculate distance between GPS coordinates using Haversine."""

    earth_radius_m = 6_371_000

    lat1 = radians(latitude1)
    lat2 = radians(latitude2)

    delta_lat = radians(latitude2 - latitude1)
    delta_lon = radians(longitude2 - longitude1)

    a = (
        sin(delta_lat / 2) ** 2
        + cos(lat1) * cos(lat2)
        * sin(delta_lon / 2) ** 2
    )

    c = 2 * atan2(
        sqrt(a),
        sqrt(1 - a)
    )

    return earth_radius_m * c


def calculate_active_duration(
    journey: Journey,
    current_time: datetime
) -> float:
    """Calculate active duration without counting paused time."""

    current_time = normalize_datetime(current_time)
    started_at = normalize_datetime(journey.started_at)

    paused_seconds = journey.total_paused_seconds or 0.0

    if journey.status == "paused" and journey.paused_at:
        paused_at = normalize_datetime(journey.paused_at)

        paused_seconds += max(
            0.0,
            (current_time - paused_at).total_seconds()
        )

    return max(
        0.0,
        (current_time - started_at).total_seconds()
        - paused_seconds
    )


def add_journey_point(
    db: Session,
    journey: Journey,
    point_data: JourneyPointCreate
) -> JourneyPoint:
    """Validate and save a GPS point and update journey statistics."""

    if journey.status != "active":
        raise HTTPException(
            status_code=400,
            detail="GPS updates are allowed only for active journeys"
        )

    now = datetime.utcnow()

    recorded_at = normalize_datetime(
        point_data.recorded_at or now
    )

    started_at = normalize_datetime(journey.started_at)

    if recorded_at > now:
        raise HTTPException(
            status_code=400,
            detail="GPS timestamp cannot be in the future"
        )

    if recorded_at < started_at:
        raise HTTPException(
            status_code=400,
            detail="GPS timestamp cannot be before journey start"
        )

    last_point = (
        db.query(JourneyPoint)
        .filter(JourneyPoint.journey_id == journey.id)
        .order_by(
            JourneyPoint.recorded_at.desc(),
            JourneyPoint.id.desc()
        )
        .first()
    )

    # Detect whether the previous GPS point belongs to
    # the period before the latest journey resume.
    last_resumed_at = journey.last_resumed_at

    if last_resumed_at is not None:
        last_resumed_at = normalize_datetime(last_resumed_at)

    resumed_without_baseline = (
        last_point is not None
        and last_resumed_at is not None
        and normalize_datetime(last_point.recorded_at) < last_resumed_at
    )

    # GPS timestamps must always move forward.
    if (
        last_point is not None
        and recorded_at <= normalize_datetime(last_point.recorded_at)
    ):
        raise HTTPException(
            status_code=400,
            detail="GPS timestamp must be later than the previous point"
        )

    distance_increment = 0.0

    # The first point after resume becomes a fresh baseline.
    # Do not calculate distance across the pause.
    if last_point is not None and not resumed_without_baseline:

        distance = calculate_distance_m(
            last_point.latitude,
            last_point.longitude,
            point_data.latitude,
            point_data.longitude
        )

        elapsed_seconds = (
            recorded_at
            - normalize_datetime(last_point.recorded_at)
        ).total_seconds()

        accuracy_is_acceptable = (
            (
                last_point.accuracy_m is None
                or last_point.accuracy_m <= 100
            )
            and (
                point_data.accuracy_m is None
                or point_data.accuracy_m <= 100
            )
        )

        if accuracy_is_acceptable and elapsed_seconds > 0:

            calculated_speed = distance / elapsed_seconds

            # Reject implausible GPS jumps.
            if calculated_speed > 100:
                raise HTTPException(
                    status_code=400,
                    detail="GPS movement is implausible. Please try again."
                )

            distance_increment = distance

    # Create the new GPS point.
    new_point = JourneyPoint(
        journey_id=journey.id,
        latitude=point_data.latitude,
        longitude=point_data.longitude,
        accuracy_m=point_data.accuracy_m,
        speed_mps=point_data.speed_mps,
        recorded_at=recorded_at
    )

    # Update the backend-calculated journey distance.
    journey.distance_travelled_m = (
        (journey.distance_travelled_m or 0.0)
        + distance_increment
    )

    # Update active journey duration.
    journey.duration_seconds = calculate_active_duration(
        journey,
        now
    )

    journey.updated_at = now

    try:
        db.add(new_point)
        db.commit()

        db.refresh(new_point)
        db.refresh(journey)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save GPS journey point"
        )

    return new_point
