
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.journey import Journey, JourneyPoint
from app.models.user import User
from app.schemas.journey import (
    JourneyStart,
    JourneyPointCreate,
    JourneyUpdate,
    JourneyResponse,
    JourneyPointResponse,
)
from app.api.dependencies import get_current_user
from app.services.journey_tracking import (
    add_journey_point,
    calculate_active_duration,
)


router = APIRouter(
    prefix="/journeys",
    tags=["Journey Tracking"]
)


def get_owned_journey(
    journey_id: int,
    user_id: int,
    db: Session
) -> Journey:
    """Return a journey only if it belongs to the logged-in user."""

    journey = (
        db.query(Journey)
        .filter(
            Journey.id == journey_id,
            Journey.user_id == user_id
        )
        .first()
    )

    if not journey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Journey not found"
        )

    return journey


# Start a journey
@router.post(
    "/",
    response_model=JourneyResponse,
    status_code=status.HTTP_201_CREATED
)
def start_journey(
    journey_data: JourneyStart,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_journey = Journey(
        user_id=current_user.id,
        **journey_data.model_dump()
    )

    try:
        db.add(new_journey)
        db.commit()
        db.refresh(new_journey)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to start journey"
        )

    return new_journey


# Get journeys belonging to the logged-in user
@router.get(
    "/",
    response_model=list[JourneyResponse]
)
def get_my_journeys(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if skip < 0 or limit < 1 or limit > 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid pagination values"
        )

    return (
        db.query(Journey)
        .filter(Journey.user_id == current_user.id)
        .order_by(Journey.started_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# Get one journey
@router.get(
    "/{journey_id}",
    response_model=JourneyResponse
)
def get_journey(
    journey_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_owned_journey(
        journey_id,
        current_user.id,
        db
    )


# Record a GPS point
@router.post(
    "/{journey_id}/points",
    response_model=JourneyPointResponse,
    status_code=status.HTTP_201_CREATED
)
def create_journey_point(
    journey_id: int,
    point_data: JourneyPointCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    journey = get_owned_journey(
        journey_id,
        current_user.id,
        db
    )

    return add_journey_point(
        db,
        journey,
        point_data
    )


# Get GPS history for one journey
@router.get(
    "/{journey_id}/points",
    response_model=list[JourneyPointResponse]
)
def get_journey_points(
    journey_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    journey = get_owned_journey(
        journey_id,
        current_user.id,
        db
    )

    return (
        db.query(JourneyPoint)
        .filter(JourneyPoint.journey_id == journey.id)
        .order_by(
            JourneyPoint.recorded_at.asc(),
            JourneyPoint.id.asc()
        )
        .all()
    )


# Pause, resume, complete or cancel a journey
@router.patch(
    "/{journey_id}",
    response_model=JourneyResponse
)
def update_journey(
    journey_id: int,
    update_data: JourneyUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    journey = get_owned_journey(
        journey_id,
        current_user.id,
        db
    )

    # Distance and duration must be calculated by the backend.
    if (
        update_data.distance_travelled_m is not None
        or update_data.duration_seconds is not None
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Journey distance and duration cannot be manually changed"
        )

    requested_status = update_data.status

    if requested_status is None:
        return journey

    if requested_status == journey.status:
        return journey

    now = datetime.utcnow()

    # An active journey can be paused or ended.
    if journey.status == "active":

        journey.duration_seconds = calculate_active_duration(
            journey,
            now
        )

        if requested_status == "paused":
            journey.paused_at = now
            journey.status = "paused"

        elif requested_status in ("completed", "cancelled"):
            journey.status = requested_status
            journey.ended_at = now

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid journey status transition"
            )

    # A paused journey can be resumed or ended.
    elif journey.status == "paused":

        if not journey.paused_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Journey pause information is missing"
            )

        if requested_status == "active":

            paused_seconds = max(
                0.0,
                (now - journey.paused_at).total_seconds()
            )

            journey.total_paused_seconds = (
                (journey.total_paused_seconds or 0.0)
                + paused_seconds
            )

            journey.paused_at = None

            # Record the exact time the journey resumed.
            journey.last_resumed_at = now

            journey.status = "active"

        elif requested_status in ("completed", "cancelled"):

            journey.duration_seconds = calculate_active_duration(
                journey,
                now
            )

            paused_seconds = max(
                0.0,
                (now - journey.paused_at).total_seconds()
            )

            journey.total_paused_seconds = (
                (journey.total_paused_seconds or 0.0)
                + paused_seconds
            )

            journey.paused_at = None
            journey.status = requested_status
            journey.ended_at = now

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid journey status transition"
            )

    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Completed or cancelled journeys cannot be changed"
        )

    journey.updated_at = now

    try:
        db.commit()
        db.refresh(journey)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update journey"
        )

    return journey
