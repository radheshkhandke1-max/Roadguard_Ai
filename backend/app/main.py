
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Application configuration
from app.core.config import settings

# Existing RoadGuard API routes
from app.api.routes.users import router as users_router
from app.api.routes.auth import router as auth_router
from app.api.routes.accidents import router as accidents_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.statistics import router as statistics_router
from app.api.routes.journeys import router as journeys_router
from app.api.routes.hazard_reports import router as hazard_reports_router

# RoadGuard Sightline routes
from app.api.routes.intersections import router as intersections_router
from app.api.routes.cameras import router as cameras_router
from app.api.routes.stream_configs import router as stream_configs_router

# Machine Learning API
from app.ml_api import router as ml_router


# ==================================================
# FASTAPI APPLICATION
# ==================================================

app = FastAPI(
    title="RoadGuard AI API",
    description=(
        "Intelligent Road Accident Monitoring "
        "and Road Safety Platform"
    ),
    version="1.0.0"
)


# ==================================================
# GENERAL APPLICATION HEALTH CHECK
# ==================================================

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "RoadGuard AI API",
        "version": "1.0.0"
    }


# ==================================================
# CORS CONFIGURATION
# ==================================================

# Local development origins
local_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",

    # Previous development network
    "http://10.103.176.194:5173",
    "http://10.103.176.194:5174",

    # Current development network
    "http://10.103.247.194:5173",
    "http://10.103.247.194:5174",
]

# Production frontend origins configured through
# the FRONTEND_ORIGINS environment variable.
production_origins = [
    origin.strip().rstrip("/")
    for origin in settings.FRONTEND_ORIGINS.split(",")
    if origin.strip()
]

# Remove duplicate origins
allowed_origins = list(
    dict.fromkeys(local_origins + production_origins)
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# ==================================================
# REGISTER API ROUTES
# ==================================================

# Authentication and users
app.include_router(users_router)
app.include_router(auth_router)

# Accident management and analytics
app.include_router(accidents_router)
app.include_router(analytics_router)
app.include_router(statistics_router)

# Machine Learning
app.include_router(ml_router)

# Live Journey Tracking
app.include_router(journeys_router)

# Road Hazard Reporting
app.include_router(hazard_reports_router)

# RoadGuard Sightline
app.include_router(intersections_router)
app.include_router(cameras_router)
app.include_router(stream_configs_router)


# ==================================================
# SECURITY NOTES
# ==================================================

# Hazard photographs must remain accessible only
# through the authenticated and permission-checked
# photo endpoint.
#
# Never add a public StaticFiles mount for /uploads.
#
# Camera credentials and stream configurations
# must remain protected by existing permissions.
#
# CORS is not authentication.
# Protected endpoints must continue enforcing JWT
# authentication and user permissions.
