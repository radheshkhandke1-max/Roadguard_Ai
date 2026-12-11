
import os
import pandas as pd
import numpy as np

from sklearn.linear_model import LinearRegression
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)


# ==================================================
# DATASET CONFIGURATION
# ==================================================

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

DATASET_PATH = os.path.join(
    BASE_DIR,
    "data",
    "road-accidents-2024-states-road-accidents.csv"
)

YEARS = [2020, 2021, 2022, 2023, 2024]

YEAR_COLUMNS = [
    f"{year} Accidents" for year in YEARS
]


# ==================================================
# LOAD AND CLEAN DATASET
# ==================================================

def load_accident_data():
    """Load and clean state-level accident statistics."""

    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    df = pd.read_csv(
        DATASET_PATH,
        encoding="utf-8-sig"
    )

    df.columns = df.columns.str.strip()

    required_columns = ["State"] + YEAR_COLUMNS

    missing_columns = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing dataset columns: {missing_columns}"
        )

    df["State"] = (
        df["State"]
        .astype(str)
        .str.strip()
    )

    for column in YEAR_COLUMNS:
        df[column] = pd.to_numeric(
            df[column]
            .astype(str)
            .str.replace(",", "", regex=False),
            errors="coerce"
        )

    df = df.dropna(
        subset=required_columns
    )

    # Exclude national aggregate rows
    df = df[
        ~df["State"].str.lower().isin(
            ["all india", "india", "total"]
        )
    ]

    # Remove empty and duplicate state records
    df = df[df["State"] != ""]
    df = df.drop_duplicates(
        subset=["State"],
        keep="first"
    )

    return df.reset_index(drop=True)


# ==================================================
# PREPARE STATE-LEVEL DATA
# ==================================================

def get_state_history(row, end_year=2024):
    """Extract historical accident figures for a state."""

    years = [
        year for year in YEARS
        if year <= end_year
    ]

    X = np.array(years).reshape(-1, 1)

    y = np.array([
        row[f"{year} Accidents"]
        for year in years
    ], dtype=float)

    return X, y


# ==================================================
# TRAIN AND EVALUATE STATE-WISE MODELS
# ==================================================

def train_forecasting_model():
    """
    Train one model per state.

    Training:
        2020-2023

    Testing:
        2024

    Baseline:
        Predict 2024 using the actual 2023 value.
    """

    df = load_accident_data()

    actual_values = []
    predicted_values = []
    baseline_values = []

    state_results = []

    for _, row in df.iterrows():

        state_name = row["State"]

        # Use 2020-2023 for training
        train_years = np.array([
            [2020],
            [2021],
            [2022],
            [2023]
        ])

        train_accidents = np.array([
            row["2020 Accidents"],
            row["2021 Accidents"],
            row["2022 Accidents"],
            row["2023 Accidents"]
        ], dtype=float)

        # Actual 2024 value
        actual_2024 = float(
            row["2024 Accidents"]
        )

        # Train an individual model for this state
        model = LinearRegression()

        model.fit(
            train_years,
            train_accidents
        )

        prediction = model.predict(
            np.array([[2024]])
        )[0]

        prediction = max(0, prediction)

        # Baseline: assume 2024 equals 2023
        baseline_prediction = float(
            row["2023 Accidents"]
        )

        actual_values.append(actual_2024)
        predicted_values.append(prediction)
        baseline_values.append(baseline_prediction)

        state_results.append({
            "state": state_name,
            "actual_2024": int(actual_2024),
            "predicted_2024": int(round(prediction)),
            "baseline_2024": int(baseline_prediction),
            "absolute_error": round(
                abs(actual_2024 - prediction), 2
            )
        })

    # Evaluate ML predictions
    mae = mean_absolute_error(
        actual_values,
        predicted_values
    )

    rmse = np.sqrt(
        mean_squared_error(
            actual_values,
            predicted_values
        )
    )

    r2 = r2_score(
        actual_values,
        predicted_values
    )

    # Evaluate simple baseline
    baseline_mae = mean_absolute_error(
        actual_values,
        baseline_values
    )

    baseline_rmse = np.sqrt(
        mean_squared_error(
            actual_values,
            baseline_values
        )
    )

    improvement = (
        ((baseline_mae - mae) / baseline_mae) * 100
        if baseline_mae > 0
        else 0
    )

    return {
        "model": "State-wise Linear Regression",
        "mae": round(float(mae), 2),
        "rmse": round(float(rmse), 2),
        "r2": round(float(r2), 4),
        "baseline_mae": round(
            float(baseline_mae), 2
        ),
        "baseline_rmse": round(
            float(baseline_rmse), 2
        ),
        "mae_improvement_over_baseline": round(
            float(improvement), 2
        ),
        "training_years": "2020-2023",
        "testing_year": 2024,
        "training_rows": len(df) * 4,
        "testing_rows": len(df),
        "states": len(df),
        "state_results": state_results,
        "evaluation_note": (
            "Historical holdout evaluation. "
            "Not a guarantee of future accuracy."
        )
    }


# ==================================================
# FORECAST ACCIDENTS FOR ONE STATE
# ==================================================

def forecast_state_accidents(
    state_name,
    forecast_year=2025
):
    """
    Forecast accident trends for a selected state.

    Uses the selected state's own historical data
    from 2020 through 2024.
    """

    if not isinstance(forecast_year, int):
        raise ValueError(
            "Forecast year must be an integer."
        )

    if forecast_year <= 2024:
        raise ValueError(
            "Forecast year must be after 2024."
        )

    if forecast_year > 2030:
        raise ValueError(
            "Forecasting beyond 2030 is not supported."
        )

    if not state_name or not state_name.strip():
        raise ValueError(
            "Please provide a valid state name."
        )

    df = load_accident_data()

    state_data = df[
        df["State"].str.casefold()
        == state_name.strip().casefold()
    ]

    if state_data.empty:

        raise ValueError(
            f"State '{state_name}' not found. "
            f"Available states: {df['State'].tolist()}"
        )

    row = state_data.iloc[0]

    X, y = get_state_history(
        row,
        end_year=2024
    )

    # Train state-specific model using all available years
    model = LinearRegression()

    model.fit(X, y)

    prediction = model.predict(
        np.array([[forecast_year]])
    )[0]

    predicted_accidents = max(
        0,
        int(round(prediction))
    )

    latest_actual = int(
        row["2024 Accidents"]
    )

    predicted_change = (
        predicted_accidents - latest_actual
    )

    percentage_change = (
        (predicted_change / latest_actual) * 100
        if latest_actual > 0
        else 0
    )

    return {
        "state": row["State"],
        "forecast_year": forecast_year,
        "predicted_accidents": predicted_accidents,
        "actual_2024_accidents": latest_actual,
        "predicted_change": predicted_change,
        "predicted_percentage_change": round(
            float(percentage_change), 2
        ),
        "model": "State-wise Linear Regression",
        "historical_years_used": YEARS,
        "forecast_type": "Experimental state-level trend forecast",
        "warning": (
            "This is an experimental statistical forecast, "
            "not a verified accident count or individual "
            "road-location risk probability."
        )
    }


# ==================================================
# FORECAST ALL STATES
# ==================================================

def forecast_all_states(forecast_year=2025):
    """Generate forecasts for every available state."""

    df = load_accident_data()

    results = []

    for state in df["State"]:

        results.append(
            forecast_state_accidents(
                state,
                forecast_year
            )
        )

    return {
        "forecast_year": forecast_year,
        "total_states": len(results),
        "model": "State-wise Linear Regression",
        "forecasts": results
    }
