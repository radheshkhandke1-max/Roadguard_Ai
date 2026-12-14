
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// ---------------- TOKEN MANAGEMENT ----------------

export function saveToken(token, remember = false) {
  localStorage.removeItem("roadguard_token");
  sessionStorage.removeItem("roadguard_token");

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("roadguard_token", token);
}

export const saveAuthToken = saveToken;

export function getToken() {
  return (
    localStorage.getItem("roadguard_token") ||
    sessionStorage.getItem("roadguard_token")
  );
}

export function logoutUser() {
  localStorage.removeItem("roadguard_token");
  sessionStorage.removeItem("roadguard_token");
}

export const clearAuthToken = logoutUser;


// ---------------- COMMON API HANDLER ----------------

async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers = {
    ...(options.body && !isFormData
      ? { "Content-Type": "application/json" }
      : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Let the browser set the multipart boundary for FormData.
  if (isFormData) {
    delete headers["Content-Type"];
    delete headers["content-type"];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;

    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : detail || `Request failed: ${response.status}`;

    throw new Error(message);
  }

  return data;
}


// ---------------- AUTHENTICATION ----------------

export function registerUser(userData) {
  return apiRequest("/users/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export async function loginUser(
  credentials,
  passwordOrRemember = false,
  rememberSession = false
) {
  let loginData;
  let remember;

  if (typeof credentials === "string") {
    loginData = {
      email: credentials,
      password: passwordOrRemember,
    };
    remember = rememberSession;
  } else {
    loginData = credentials;
    remember = Boolean(passwordOrRemember);
  }

  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(loginData),
  });

  if (data.access_token) {
    saveToken(data.access_token, remember);
  }

  return data;
}

export function getCurrentUser() {
  return apiRequest("/users/me");
}

export function changePassword(passwordData) {
  return apiRequest("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(passwordData),
  });
}


// ---------------- ACCIDENT ANALYTICS ----------------

export function getAccidentStatistics() {
  return apiRequest("/analytics/statistics");
}

export function getAccidentsByYear() {
  return apiRequest("/analytics/by-year");
}

export function getAccidentsBySeverity() {
  return apiRequest("/analytics/by-severity");
}

export function getAccidentHotspots(minAccidents = 2) {
  return apiRequest(
    `/analytics/hotspots?min_accidents=${minAccidents}`
  );
}


// ---------------- ACCIDENT RECORDS ----------------

export function getAccidents() {
  return apiRequest("/accidents/");
}

export function getAccidentById(accidentId) {
  return apiRequest(`/accidents/${accidentId}`);
}

export function createAccident(accidentData) {
  return apiRequest("/accidents/", {
    method: "POST",
    body: JSON.stringify(accidentData),
  });
}

export function updateAccident(accidentId, accidentData) {
  return apiRequest(`/accidents/${accidentId}`, {
    method: "PUT",
    body: JSON.stringify(accidentData),
  });
}

export function deleteAccident(accidentId) {
  return apiRequest(`/accidents/${accidentId}`, {
    method: "DELETE",
  });
}


// ---------------- BACKEND HEALTH ----------------

export function getBackendHealth() {
  return apiRequest("/api/health");
}


// ---------------- INDIA ROAD ACCIDENT STATISTICS ----------------

export function getIndiaStatisticsOverview() {
  return apiRequest("/statistics/overview");
}

export function getIndiaAccidentsByYear() {
  return apiRequest("/statistics/by-year");
}

export function getIndiaAccidentsByState(year = 2024) {
  return apiRequest(`/statistics/by-state?year=${year}`);
}

export function getTopAccidentStates(year = 2024, limit = 10) {
  return apiRequest(
    `/statistics/top-states?year=${year}&limit=${limit}`
  );
}


// ---------------- LIVE JOURNEY TRACKING ----------------

export function startJourney(journeyData) {
  return apiRequest("/journeys/", {
    method: "POST",
    body: JSON.stringify(journeyData),
  });
}

export function getMyJourneys(skip = 0, limit = 50) {
  return apiRequest(`/journeys/?skip=${skip}&limit=${limit}`);
}

export function getJourney(journeyId) {
  return apiRequest(`/journeys/${journeyId}`);
}

export function recordJourneyPoint(journeyId, pointData) {
  return apiRequest(`/journeys/${journeyId}/points`, {
    method: "POST",
    body: JSON.stringify(pointData),
  });
}

export function getJourneyPoints(journeyId) {
  return apiRequest(`/journeys/${journeyId}/points`);
}

export function updateJourney(journeyId, status) {
  return apiRequest(`/journeys/${journeyId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}


// ---------------- ROAD HAZARD REPORTING ----------------

// Submit a new hazard report.
// reportData must be FormData.
export function createHazardReport(reportData) {
  return apiRequest("/hazard-reports/", {
    method: "POST",
    body: reportData,
  });
}

// Get all non-rejected hazard reports for the map.
export function getHazardReports(skip = 0, limit = 100) {
  return apiRequest(
    `/hazard-reports/?skip=${skip}&limit=${limit}`
  );
}

// Get reports submitted by the logged-in user.
export function getMyHazardReports(skip = 0, limit = 50) {
  return apiRequest(
    `/hazard-reports/mine?skip=${skip}&limit=${limit}`
  );
}

// Administrator-only report status update.
export function updateHazardReportStatus(reportId, status) {
  return apiRequest(
    `/hazard-reports/${reportId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
}

// ---------------- ROADGUARD SIGHTLINE - INTERSECTIONS ----------------

// Get active intersections. Optional search filters by name, road or location.
export function getIntersections(search = "") {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : "";

  return apiRequest(`/sightline/intersections/${query}`);
}

// Register an intersection. Administrator permission is checked by the backend.
export function createIntersection(intersectionData) {
  return apiRequest("/sightline/intersections/", {
    method: "POST",
    body: JSON.stringify(intersectionData),
  });
}

// Update an existing intersection.
export function updateIntersection(intersectionId, intersectionData) {
  return apiRequest(`/sightline/intersections/${intersectionId}`, {
    method: "PATCH",
    body: JSON.stringify(intersectionData),
  });
}

// Deactivate an intersection without deleting its database record.
export function deactivateIntersection(intersectionId) {
  return apiRequest(`/sightline/intersections/${intersectionId}`, {
    method: "DELETE",
  });
}

// ---------------- ROADGUARD SIGHTLINE - CCTV CAMERAS ----------------

// Get all active cameras, optionally filtered by intersection.
export function getCameras(intersectionId = null) {
  const query = intersectionId
    ? `?intersection_id=${encodeURIComponent(intersectionId)}`
    : "";

  return apiRequest(`/sightline/cameras/${query}`);
}

// Register a new camera. Backend enforces administrator access.
export function createCamera(cameraData) {
  return apiRequest("/sightline/cameras/", {
    method: "POST",
    body: JSON.stringify(cameraData),
  });
}

// Update camera information and authorisation status.
export function updateCamera(cameraId, cameraData) {
  return apiRequest(`/sightline/cameras/${cameraId}`, {
    method: "PATCH",
    body: JSON.stringify(cameraData),
  });
}

// Deactivate a camera without deleting its database record.
export function deactivateCamera(cameraId) {
  return apiRequest(`/sightline/cameras/${cameraId}`, {
    method: "DELETE",
  });
}
