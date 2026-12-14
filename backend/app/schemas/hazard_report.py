
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, Field, ConfigDict


HazardCategory = Literal[
    "Potholes and Damaged Roads",
    "Waterlogging",
    "Broken Streetlights",
    "Construction",
    "Fallen Trees",
    "Signal Problems",
    "Road Blockages",
    "Accident Locations",
    "Other",
]

HazardStatus = Literal[
    "Pending",
    "Verified",
    "Resolved",
    "Rejected",
]


class HazardReportCreate(BaseModel):
    category: HazardCategory

    description: str = Field(
        min_length=5,
        max_length=2000
    )

    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)

    location_text: Optional[str] = Field(
        default=None,
        max_length=500
    )


class HazardReportStatusUpdate(BaseModel):
    status: Literal[
        "Verified",
        "Resolved",
        "Rejected",
    ]


class HazardReportResponse(BaseModel):
    id: int
    category: HazardCategory
    description: str

    latitude: float
    longitude: float
    location_text: Optional[str] = None

    photo_path: Optional[str] = None

    reporter_id: int
    status: HazardStatus

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
