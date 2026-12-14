from datetime import datetime
from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.db.database import get_db
from app.models.intersection import Intersection
from app.models.user import User

from app.schemas.intersection import (
    IntersectionCreate,
    IntersectionUpdate,
    IntersectionResponse,
)

from app.api.dependencies import (
    get_current_user,
    get_current_admin,
)


router = APIRouter(
    prefix="/sightline/intersections",
    tags=["RoadGuard Sightline - Intersections"],
)


# VIEW INTERSECTIONS
# Any authenticated user can view active intersections.
@router.get(
    "/",
    response_model=list[IntersectionResponse],
)
def get_intersections(
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if skip < 0 or limit < 1 or limit > 200:
        raise HTTPException(
            status_code=400,
            detail="Invalid pagination values",
        )

    query = db.query(Intersection).filter(
        Intersection.is_active == True
    )

    if search and search.strip():
        term = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Intersection.name.ilike(term),
                Intersection.road_name.ilike(term),
                Intersection.location_text.ilike(term),
            )
        )

    return (
        query.order_by(Intersection.name.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# CREATE INTERSECTION
# Administrator only.
@router.post(
    "/",
    response_model=IntersectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_intersection(
    data: IntersectionCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    intersection = Intersection(
        name=data.name.strip(),
        road_name=data.road_name,
        location_text=data.location_text,
        description=data.description,
        latitude=data.latitude,
        longitude=data.longitude,
        created_by=current_admin.id,
    )

    try:
        db.add(intersection)
        db.commit()
        db.refresh(intersection)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to register intersection",
        )

    return intersection


# UPDATE INTERSECTION
# Administrator only.
@router.patch(
    "/{intersection_id}",
    response_model=IntersectionResponse,
)
def update_intersection(
    intersection_id: int,
    data: IntersectionUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    intersection = (
        db.query(Intersection)
        .filter(Intersection.id == intersection_id)
        .first()
    )

    if not intersection:
        raise HTTPException(
            status_code=404,
            detail="Intersection not found",
        )

    changes = data.model_dump(exclude_unset=True)

    if not changes:
        raise HTTPException(
            status_code=400,
            detail="No update information provided",
        )

    for field, value in changes.items():
        if value is None and field in (
            "name",
            "latitude",
            "longitude",
        ):
            raise HTTPException(
                status_code=400,
                detail=f"{field} cannot be empty",
            )

        if field == "name" and value is not None:
            value = value.strip()

        setattr(intersection, field, value)

    intersection.updated_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(intersection)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update intersection",
        )

    return intersection


# DELETE INTERSECTION
# Soft deletion: preserve the database record.
# Administrator only.
@router.delete("/{intersection_id}")
def deactivate_intersection(
    intersection_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    intersection = (
        db.query(Intersection)
        .filter(
            Intersection.id == intersection_id,
            Intersection.is_active == True,
        )
        .first()
    )

    if not intersection:
        raise HTTPException(
            status_code=404,
            detail="Intersection not found",
        )

    intersection.is_active = False
    intersection.updated_at = datetime.utcnow()

    try:
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to deactivate intersection",
        )

    return {
        "message": "Intersection deactivated successfully",
        "intersection_id": intersection_id,
    }