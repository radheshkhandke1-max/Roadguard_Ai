
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.camera import Camera
from app.models.intersection import Intersection
from app.models.user import User
from app.schemas.camera import CameraCreate, CameraUpdate, CameraResponse
from app.api.dependencies import get_current_user, get_current_admin


router = APIRouter(
    prefix="/sightline/cameras",
    tags=["RoadGuard Sightline - CCTV Cameras"],
)


@router.get("/", response_model=list[CameraResponse])
def get_cameras(
    intersection_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Camera).filter(Camera.is_active == True)

    if intersection_id is not None:
        query = query.filter(Camera.intersection_id == intersection_id)

    cameras = query.order_by(Camera.name.asc()).all()

    # Administrators can access complete camera information.
    if current_user.is_admin:
        return cameras

    # Hide private owner contact information from ordinary users.
    safe_cameras = []

    for camera in cameras:
        camera_data = CameraResponse.model_validate(camera).model_dump()
        camera_data["owner_contact"] = None
        safe_cameras.append(camera_data)

    return safe_cameras


@router.post(
    "/",
    response_model=CameraResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_camera(
    data: CameraCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    intersection = (
        db.query(Intersection)
        .filter(
            Intersection.id == data.intersection_id,
            Intersection.is_active == True,
        )
        .first()
    )

    if not intersection:
        raise HTTPException(
            status_code=404,
            detail="Active intersection not found",
        )

    camera_code = data.camera_code.strip()

    existing = (
        db.query(Camera)
        .filter(Camera.camera_code == camera_code)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Camera code already exists",
        )

    camera = Camera(
        name=data.name.strip(),
        camera_code=camera_code,
        intersection_id=data.intersection_id,
        owner_name=data.owner_name.strip(),
        owner_contact=data.owner_contact,
        coverage_description=data.coverage_description,
        direction=data.direction,
        permission_status="pending",
        connection_status="unknown",
        connection_type="uploaded",
        created_by=current_admin.id,
    )

    db.add(camera)

    try:
        db.commit()
        db.refresh(camera)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to register camera",
        )

    return camera


@router.patch("/{camera_id}", response_model=CameraResponse)
def update_camera(
    camera_id: int,
    data: CameraUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    camera = db.query(Camera).filter(Camera.id == camera_id).first()

    if not camera:
        raise HTTPException(
            status_code=404,
            detail="Camera not found",
        )

    changes = data.model_dump(exclude_unset=True)

    allowed_values = {
        "permission_status": {"pending", "approved", "rejected"},
        "connection_status": {"offline", "unknown"},
        "connection_type": {"live", "archived", "uploaded"},
    }

    for field, value in changes.items():

        if field in allowed_values and value not in allowed_values[field]:
            if field == "connection_status" and value == "online":
                raise HTTPException(
                    status_code=403,
                    detail=(
                        "Online status can only be assigned "
                        "after genuine stream verification."
                    ),
                )

            raise HTTPException(
                status_code=400,
                detail=f"Invalid {field}",
            )

        if field == "is_active" and value is False:
            camera.is_active = False

        elif value is not None:
            if field in ("name", "owner_name", "direction"):
                value = value.strip()

            setattr(camera, field, value)

    camera.updated_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(camera)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update camera",
        )

    return camera


@router.delete("/{camera_id}")
def deactivate_camera(
    camera_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    camera = (
        db.query(Camera)
        .filter(
            Camera.id == camera_id,
            Camera.is_active == True,
        )
        .first()
    )

    if not camera:
        raise HTTPException(
            status_code=404,
            detail="Camera not found",
        )

    camera.is_active = False
    camera.updated_at = datetime.utcnow()

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to deactivate camera",
        )

    return {
        "message": "Camera deactivated successfully",
        "camera_id": camera_id,
    }
