
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse
from pydantic import ValidationError
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_current_admin
from app.db.database import get_db
from app.models.hazard_report import HazardReport
from app.models.user import User
from app.schemas.hazard_report import (
    HazardReportCreate,
    HazardReportResponse,
    HazardReportStatusUpdate,
)


router = APIRouter(
    prefix="/hazard-reports",
    tags=["Road Hazard Reports"],
)

MAX_PHOTO_SIZE = 5 * 1024 * 1024

UPLOAD_DIRECTORY = (
    Path(__file__).resolve().parents[3]
    / "uploads"
    / "hazard_photos"
)

ALLOWED_IMAGE_FORMATS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}

ALLOWED_PHOTO_EXTENSIONS = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}

ALLOWED_TRANSITIONS = {
    "Pending": {"Verified", "Rejected"},
    "Verified": {"Resolved", "Rejected"},
    "Resolved": set(),
    "Rejected": set(),
}


# CREATE HAZARD REPORT

@router.post(
    "/",
    response_model=HazardReportResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_hazard_report(
    category: str = Form(...),
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    location_text: str | None = Form(None),
    photo: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        report_data = HazardReportCreate(
            category=category,
            description=description,
            latitude=latitude,
            longitude=longitude,
            location_text=location_text,
        )
    except ValidationError as exc:
        raise HTTPException(
            status_code=422,
            detail="Invalid hazard report details",
        ) from exc

    photo_path = None
    saved_file = None

    if photo is not None:
        contents = await photo.read(MAX_PHOTO_SIZE + 1)

        if len(contents) > MAX_PHOTO_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Photo must not exceed 5 MB",
            )

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded photo is empty",
            )

        try:
            with Image.open(BytesIO(contents)) as image:
                image.verify()

            with Image.open(BytesIO(contents)) as image:
                image_format = image.format

            if image_format not in ALLOWED_IMAGE_FORMATS:
                raise HTTPException(
                    status_code=415,
                    detail="Only JPEG, PNG and WebP images are allowed",
                )

        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise HTTPException(
                status_code=415,
                detail="Uploaded file is not a valid image",
            ) from exc

        filename = (
            f"{uuid4().hex}"
            f"{ALLOWED_IMAGE_FORMATS[image_format]}"
        )

        UPLOAD_DIRECTORY.mkdir(
            parents=True,
            exist_ok=True,
        )

        saved_file = UPLOAD_DIRECTORY / filename
        saved_file.write_bytes(contents)

        # Preserve the existing database path format.
        photo_path = f"/uploads/hazard_photos/{filename}"

    new_report = HazardReport(
        category=report_data.category,
        description=report_data.description,
        latitude=report_data.latitude,
        longitude=report_data.longitude,
        location_text=report_data.location_text,
        photo_path=photo_path,
        reporter_id=current_user.id,
        status="Pending",
    )

    try:
        db.add(new_report)
        db.commit()
        db.refresh(new_report)

    except Exception as exc:
        db.rollback()

        if saved_file and saved_file.exists():
            saved_file.unlink()

        raise HTTPException(
            status_code=500,
            detail="Unable to save hazard report",
        ) from exc

    return new_report


# GET MY HAZARD REPORTS

@router.get(
    "/mine",
    response_model=list[HazardReportResponse],
)
def get_my_hazard_reports(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(HazardReport)
        .filter(HazardReport.reporter_id == current_user.id)
        .order_by(HazardReport.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# GET HAZARD REPORTS FOR MAP

@router.get(
    "/",
    response_model=list[HazardReportResponse],
)
def get_hazard_reports_for_map(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(HazardReport)
        .filter(HazardReport.status != "Rejected")
        .order_by(HazardReport.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


# SECURE HAZARD REPORT PHOTO ACCESS

@router.get("/{report_id}/photo")
def get_hazard_report_photo(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = (
        db.query(HazardReport)
        .filter(HazardReport.id == report_id)
        .first()
    )

    if report is None or not report.photo_path:
        raise HTTPException(
            status_code=404,
            detail="Hazard report photo not found",
        )

    # Pending and rejected photos are restricted
    # to their owner and administrators.
    if report.status in {"Pending", "Rejected"}:
        if (
            report.reporter_id != current_user.id
            and not current_user.is_admin
        ):
            raise HTTPException(
                status_code=403,
                detail="You are not authorised to view this photo",
            )

    filename = Path(report.photo_path).name
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_PHOTO_EXTENSIONS:
        raise HTTPException(
            status_code=404,
            detail="Hazard report photo not found",
        )

    photo_directory = UPLOAD_DIRECTORY.resolve()
    photo_file = (photo_directory / filename).resolve()

    # Prevent path traversal outside the photo directory.
    if (
        photo_file.parent != photo_directory
        or not photo_file.is_file()
    ):
        raise HTTPException(
            status_code=404,
            detail="Hazard report photo not found",
        )

    return FileResponse(
        path=photo_file,
        media_type=ALLOWED_PHOTO_EXTENSIONS[extension],
        filename=filename,
        content_disposition_type="inline",
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        },
    )


# ADMINISTRATOR: UPDATE REPORT STATUS

@router.patch(
    "/{report_id}/status",
    response_model=HazardReportResponse,
)
def update_hazard_report_status(
    report_id: int,
    update_data: HazardReportStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    report = (
        db.query(HazardReport)
        .filter(HazardReport.id == report_id)
        .first()
    )

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Hazard report not found",
        )

    new_status = update_data.status

    allowed_statuses = ALLOWED_TRANSITIONS.get(
        report.status,
        set(),
    )

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Cannot change report status from "
                f"{report.status} to {new_status}"
            ),
        )

    report.status = new_status

    try:
        db.commit()
        db.refresh(report)

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update report status",
        ) from exc

    return report
