
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.users import router as users_router
from app.api.routes.auth import router as auth_router
from app.api.routes.accidents import router as accidents_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.statistics import router as statistics_router
from app.ml_api import router as ml_router


# -----------------------------------------
# ROADGUARD AI APPLICATION
# -----------------------------------------

app = FastAPI(
    title="RoadGuard AI API",
    description=(
        "Intelligent Road Accident Monitoring "
        "and Road Safety Platform"
    ),
    version="1.0.0"
)


# -----------------------------------------
# CORS CONFIGURATION
# -----------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_origin_regex=(
        r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# -----------------------------------------
# REGISTER API ROUTERS
# -----------------------------------------

app.include_router(users_router)
app.include_router(auth_router)
app.include_router(accidents_router)
app.include_router(analytics_router)
app.include_router(statistics_router)
app.include_router(ml_router)


# -----------------------------------------
# ROOT ENDPOINT
# -----------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to RoadGuard AI Backend!",
        "status": "Running",
        "application": "RoadGuard AI",
        "version": "1.0.0"
    }


# -----------------------------------------
# HEALTH CHECK
# -----------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "RoadGuard AI",
        "backend": "FastAPI",
        "version": "1.0.0"
    }


# -----------------------------------------
# SERVER STATUS
# -----------------------------------------

@app.get("/api/status")
def application_status():
    return {
        "application": "RoadGuard AI",
        "status": "online",
        "message": "All registered API routers are available."
    }
