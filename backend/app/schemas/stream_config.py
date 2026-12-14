
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class StreamConfigCreate(BaseModel):
    stream_type: Literal["rtsp", "hls"] = "rtsp"

    # Only administrators can submit this.
    # The value is encrypted before database storage.
    stream_url: str = Field(
        min_length=10,
        max_length=2048,
        repr=False,
    )


class StreamConfigUpdate(BaseModel):
    stream_type: Literal["rtsp", "hls"] | None = None

    stream_url: str | None = Field(
        default=None,
        min_length=10,
        max_length=2048,
        repr=False,
    )

    is_enabled: bool | None = None


class StreamConfigResponse(BaseModel):
    id: int
    camera_id: int
    stream_type: str
    is_enabled: bool
    created_by: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
