
from fastapi import APIRouter, HTTPException, Query

from app.services.accident_trend_forecasting import (
    load_accident_data,
    train_forecasting_model,
    forecast_state_accidents,
    forecast_all_states
)

router = APIRouter(
    prefix="/api/ml",
    tags=["AI Accident Forecasting"]
)


# -----------------------------------------
# ML SERVICE HEALTH
# -----------------------------------------

@router.get("/health")
def ml_health():
    return {
        "status": "healthy",
        "service": "RoadGuard AI ML Service",
        "model": "State-wise Linear Regression"
    }


# -----------------------------------------
# GET AVAILABLE STATES
# -----------------------------------------

@router.get("/states")
def get_states():
    try:
        df = load_accident_data()

        states = sorted(df["State"].tolist())

        return {
            "total_states": len(states),
            "states": states
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# -----------------------------------------
# MODEL EVALUATION
# -----------------------------------------

@router.get("/evaluation")
def get_model_evaluation():
    try:
        return train_forecasting_model()

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# -----------------------------------------
# FORECAST ONE STATE
# -----------------------------------------

@router.get("/forecast/{state_name}")
def get_state_forecast(
    state_name: str,
    year: int = Query(default=2025, ge=2025, le=2030)
):
    try:
        df = load_accident_data()

        available_states = df["State"].tolist()

        matching_state = next(
            (
                state for state in available_states
                if state.casefold() == state_name.strip().casefold()
            ),
            None
        )

        if matching_state is None:
            raise HTTPException(
                status_code=404,
                detail=f"State '{state_name}' not found."
            )

        return forecast_state_accidents(
            matching_state,
            forecast_year=year
        )

    except HTTPException:
        raise

    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# -----------------------------------------
# FORECAST ALL STATES
# -----------------------------------------

@router.get("/forecast-all")
def get_all_state_forecasts(
    year: int = Query(default=2025, ge=2025, le=2030)
):
    try:
        return forecast_all_states(
            forecast_year=year
        )

    except (ValueError, FileNotFoundError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
