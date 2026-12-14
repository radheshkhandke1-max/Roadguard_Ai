
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


class CameraCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    camera_code: str = Field(min_length=2, max_length=100)
    intersection_id: int = Field(gt=0)

    owner_name: str = Field(min_length=2, max_length=150)
    owner_contact: Optional[str] = Field(default=None, max_length=100)

    coverage_description: Optional[str] = None
    direction: Optional[str] = Field(default=None, max_length=100)

    permission_status: str = "pending"
    connection_status: str = "unknown"
    connection_type: str = "uploaded"


class CameraUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    owner_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    owner_contact: Optional[str] = None
    coverage_description: Optional[str] = None
    direction: Optional[str] = None
    permission_status: Optional[str] = None
    connection_status: Optional[str] = None
    connection_type: Optional[str] = None
    is_active: Optional[bool] = None


class CameraResponse(BaseModel):
    id: int
    name: str
    camera_code: str
    intersection_id: int
    owner_name: str
    owner_contact: Optional[str]
    coverage_description: Optional[str]
    direction: Optional[str]
    permission_status: str
    connection_status: str
    connection_type: str
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
