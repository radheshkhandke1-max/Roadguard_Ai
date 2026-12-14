
import ssl
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings


# ==================================================
# DATABASE CONFIGURATION
# ==================================================

DATABASE_URL = settings.DATABASE_URL

# Prevent accidental SQLite usage in production.
# Local development continues to support SQLite.
if (
    settings.ENVIRONMENT.lower() == "production"
    and not DATABASE_URL.startswith(
        ("postgresql://", "postgresql+pg8000://")
    )
):
    raise RuntimeError(
        "Production requires a PostgreSQL DATABASE_URL. "
        "SQLite is not allowed in production."
    )


# ==================================================
# DATABASE CONNECTION ARGUMENTS
# ==================================================

connect_args = {}

if DATABASE_URL.startswith("sqlite"):
    # SQLite-specific connection setting
    connect_args = {
        "check_same_thread": False
    }

elif DATABASE_URL.startswith(
    ("postgresql://", "postgresql+pg8000://")
):
    # Verify Supabase PostgreSQL connections using
    # the official root certificate included in backend.
    certificate_path = (
        Path(__file__).resolve().parents[2]
        / "prod-ca-2021.crt"
    )

    if not certificate_path.exists():
        raise FileNotFoundError(
            f"PostgreSQL SSL certificate not found: "
            f"{certificate_path}"
        )

    ssl_context = ssl.create_default_context(
        cafile=str(certificate_path)
    )

    connect_args = {
        "ssl_context": ssl_context
    }


# ==================================================
# SQLALCHEMY ENGINE
# ==================================================

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True
)


# ==================================================
# BASE MODEL
# ==================================================

Base = declarative_base()


# ==================================================
# DATABASE SESSION
# ==================================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# ==================================================
# DATABASE DEPENDENCY
# ==================================================

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
