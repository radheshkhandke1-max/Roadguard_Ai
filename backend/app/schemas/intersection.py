from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


class IntersectionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)

    road_name: Optional[str] = Field(
        default=None,
        max_length=200,
    )

    location_text: Optional[str] = Field(
        default=None,
        max_length=500,
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000,
    )

    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class IntersectionUpdate(BaseModel):
    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    road_name: Optional[str] = Field(
        default=None,
        max_length=200,
    )

    location_text: Optional[str] = Field(
        default=None,
        max_length=500,
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000,
    )

    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90,
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180,
    )

    is_active: Optional[bool] = None


class IntersectionResponse(BaseModel):
    id: int
    name: str
    road_name: Optional[str]
    location_text: Optional[str]
    description: Optional[str]

    latitude: float
    longitude: float

    is_active: bool
    created_by: int

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)