
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, Field, ConfigDict


JourneyStatus = Literal[
    "active",
    "paused",
    "completed",
    "cancelled",
]


class JourneyStart(BaseModel):
    origin_name: str = Field(min_length=1, max_length=255)
    origin_latitude: float = Field(ge=-90, le=90)
    origin_longitude: float = Field(ge=-180, le=180)

    destination_name: str = Field(min_length=1, max_length=255)
    destination_latitude: float = Field(ge=-90, le=90)
    destination_longitude: float = Field(ge=-180, le=180)

    route_geometry: Optional[str] = None
    planned_distance_m: Optional[float] = Field(
        default=None,
        ge=0
    )


class JourneyPointCreate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)

    accuracy_m: Optional[float] = Field(
        default=None,
        ge=0
    )

    speed_mps: Optional[float] = Field(
        default=None,
        ge=0
    )

    recorded_at: Optional[datetime] = None


class JourneyUpdate(BaseModel):
    status: Optional[JourneyStatus] = None

    distance_travelled_m: Optional[float] = Field(
        default=None,
        ge=0
    )

    duration_seconds: Optional[float] = Field(
        default=None,
        ge=0
    )


class JourneyResponse(BaseModel):
    id: int
    user_id: int

    origin_name: str
    origin_latitude: float
    origin_longitude: float

    destination_name: str
    destination_latitude: float
    destination_longitude: float

    route_geometry: Optional[str] = None

    status: JourneyStatus

    started_at: datetime
    paused_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None

    distance_travelled_m: float
    planned_distance_m: Optional[float] = None

    duration_seconds: float
    total_paused_seconds: float = 0.0

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class JourneyPointResponse(BaseModel):
    id: int
    journey_id: int

    latitude: float
    longitude: float

    accuracy_m: Optional[float] = None
    speed_mps: Optional[float] = None

    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)
