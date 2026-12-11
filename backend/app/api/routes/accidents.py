
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.accident import Accident
from app.schemas.accident import (
    AccidentCreate,
    AccidentUpdate,
    AccidentResponse
)
from app.models.user import User
from app.api.dependencies import get_current_user


router = APIRouter(
    prefix="/accidents",
    tags=["Accident Management"]
)


# Get All Accident Records
@router.get("/", response_model=list[AccidentResponse])
def get_all_accidents(
    skip: int = 0,
    limit: int = 100,
    severity: str = None,
    location: str = None,
    db: Session = Depends(get_db)
):
    if skip < 0 or limit < 1 or limit > 500:
        raise HTTPException(
            status_code=400,
            detail="Invalid pagination values"
        )

    query = db.query(Accident)

    if severity:
        query = query.filter(
            Accident.severity.ilike(severity)
        )

    if location:
        query = query.filter(
            Accident.location.ilike(f"%{location}%")
        )

    return query.order_by(
        Accident.accident_date.desc()
    ).offset(skip).limit(limit).all()


# Get Accident by ID
@router.get("/{accident_id}", response_model=AccidentResponse)
def get_accident(
    accident_id: int,
    db: Session = Depends(get_db)
):
    accident = db.query(Accident).filter(
        Accident.id == accident_id
    ).first()

    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident record not found"
        )

    return accident


# Create New Accident Record
@router.post(
    "/",
    response_model=AccidentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_accident(
    accident_data: AccidentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_accident = Accident(
        **accident_data.model_dump()
    )

    try:
        db.add(new_accident)
        db.commit()
        db.refresh(new_accident)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create accident record"
        )

    return new_accident


# Update Accident Record
@router.put(
    "/{accident_id}",
    response_model=AccidentResponse
)
def update_accident(
    accident_id: int,
    accident_data: AccidentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    accident = db.query(Accident).filter(
        Accident.id == accident_id
    ).first()

    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident record not found"
        )

    update_data = accident_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(accident, field, value)

    try:
        db.commit()
        db.refresh(accident)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update accident record"
        )

    return accident


# Delete Accident Record
@router.delete("/{accident_id}")
def delete_accident(
    accident_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    accident = db.query(Accident).filter(
        Accident.id == accident_id
    ).first()

    if not accident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Accident record not found"
        )

    try:
        db.delete(accident)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete accident record"
        )

    return {
        "message": "Accident record deleted successfully"
    }
