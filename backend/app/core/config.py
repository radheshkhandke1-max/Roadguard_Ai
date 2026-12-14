
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "RoadGuard AI"

    # Application environment:
    # development = Local development
    # production = Render deployment
    ENVIRONMENT: str = "development"

    # Authentication security
    SECRET_KEY: str

    ALGORITHM: str = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Database configuration
    # Local development can use SQLite.
    # Production must use PostgreSQL.
    DATABASE_URL: str = "sqlite:///./roadguard.db"

    # Sightline camera stream encryption
    STREAM_ENCRYPTION_KEY: str

    # Comma-separated list of authorised camera stream hosts
    SIGHTLINE_ALLOWED_STREAM_HOSTS: str = ""

    # Comma-separated production frontend origins
    FRONTEND_ORIGINS: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
