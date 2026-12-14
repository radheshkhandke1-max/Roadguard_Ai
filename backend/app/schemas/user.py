
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# User Registration Schema
class UserCreate(BaseModel):
    full_name: str = Field(
        min_length=3,
        max_length=100
    )

    email: EmailStr

    mobile_number: Optional[str] = Field(
        default=None,
        min_length=10,
        max_length=15
    )

    password: str = Field(
        min_length=8,
        max_length=72
    )


# User Profile Update Schema
class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=100
    )

    email: Optional[EmailStr] = None

    mobile_number: Optional[str] = Field(
        default=None,
        min_length=10,
        max_length=15
    )


# User Response Schema
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    mobile_number: Optional[str] = None
    is_active: bool
    is_admin: bool = False

    model_config = ConfigDict(
        from_attributes=True
    )
