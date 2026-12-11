
from pydantic import BaseModel, EmailStr, Field


# User Login Schema
class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(
        min_length=1,
        max_length=72
    )


# JWT Token Response
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Change Password Schema
class PasswordChange(BaseModel):
    current_password: str = Field(
        min_length=1,
        max_length=72
    )

    new_password: str = Field(
        min_length=8,
        max_length=72
    )
