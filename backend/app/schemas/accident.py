
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# Accident Creation Schema
class AccidentCreate(BaseModel):

    accident_type: Optional[str] = Field(
        default=None,
        max_length=100
    )

    severity: Optional[str] = Field(
        default=None,
        max_length=50
    )

    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    location: Optional[str] = Field(
        default=None,
        max_length=255
    )

    accident_date: Optional[datetime] = None

    deaths: int = Field(default=0, ge=0)

    injuries: int = Field(default=0, ge=0)

    description: Optional[str] = None

    data_source: Optional[str] = Field(
        default=None,
        max_length=255
    )


# Accident Update Schema
class AccidentUpdate(BaseModel):

    accident_type: Optional[str] = None

    severity: Optional[str] = None

    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    location: Optional[str] = None

    accident_date: Optional[datetime] = None

    deaths: Optional[int] = Field(
        default=None,
        ge=0
    )

    injuries: Optional[int] = Field(
        default=None,
        ge=0
    )

    description: Optional[str] = None

    data_source: Optional[str] = None


# Accident Response Schema
class AccidentResponse(BaseModel):

    id: int
    accident_type: Optional[str] = None
    severity: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location: Optional[str] = None
    accident_date: Optional[datetime] = None
    deaths: int
    injuries: int
    description: Optional[str] = None
    data_source: Optional[str] = None
    verification_status: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(
        from_attributes=True
    )
