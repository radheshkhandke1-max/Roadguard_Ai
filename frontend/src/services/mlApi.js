
const ML_API_BASE_URL =
  import.meta.env.VITE_ML_API_BASE_URL ||
  "http://127.0.0.1:8000/api/ml";

// Common request handler
async function mlApiRequest(endpoint) {
  try {
    const response = await fetch(
      `${ML_API_BASE_URL}${endpoint}`
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || `ML request failed: ${response.status}`
      );
    }

    return data;

  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to RoadGuard AI ML API. " +
        "Please make sure the backend is running on port 8000."
      );
    }

    throw error;
  }
}


// Get available states
export function getMLStates() {
  return mlApiRequest("/states");
}


// Get model evaluation metrics
export function getMLEvaluation() {
  return mlApiRequest("/evaluation");
}


// Get forecast for one state
export function getMLStateForecast(stateName, year = 2025) {
  return mlApiRequest(
    `/forecast/${encodeURIComponent(stateName)}?year=${year}`
  );
}


// Get forecasts for all states
export function getMLAllForecasts(year = 2025) {
  return mlApiRequest(`/forecast-all?year=${year}`);
}


// Check ML service health
export function getMLHealth() {
  return mlApiRequest("/health");
}
