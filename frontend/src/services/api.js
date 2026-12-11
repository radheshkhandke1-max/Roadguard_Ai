
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// ---------------- TOKEN MANAGEMENT ----------------

export function saveToken(token, remember = false) {
  localStorage.removeItem("roadguard_token");
  sessionStorage.removeItem("roadguard_token");

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("roadguard_token", token);
}

// Compatibility with AuthContext.jsx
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

// Compatibility with AuthContext.jsx
export const clearAuthToken = logoutUser;

// ---------------- COMMON API HANDLER ----------------

async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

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

// Register user
export function registerUser(userData) {
  return apiRequest("/users/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

// Login user
// Supports both:
// loginUser({ email, password }, remember)
// loginUser(email, password, remember)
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

// Get logged-in user
export function getCurrentUser() {
  return apiRequest("/users/me");
}

// Change password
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

// Get all accident records
export function getAccidents() {
  return apiRequest("/accidents/");
}

// Get one accident record
export function getAccidentById(accidentId) {
  return apiRequest(`/accidents/${accidentId}`);
}

// Create accident record
export function createAccident(accidentData) {
  return apiRequest("/accidents/", {
    method: "POST",
    body: JSON.stringify(accidentData),
  });
}

// Update accident record
export function updateAccident(accidentId, accidentData) {
  return apiRequest(`/accidents/${accidentId}`, {
    method: "PUT",
    body: JSON.stringify(accidentData),
  });
}

// Delete accident record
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

// Get overall MoRTH statistics
export function getIndiaStatisticsOverview() {
  return apiRequest("/statistics/overview");
}

// Get accident totals for each year
export function getIndiaAccidentsByYear() {
  return apiRequest("/statistics/by-year");
}

// Get state-wise accident statistics
export function getIndiaAccidentsByState(year = 2024) {
  return apiRequest(`/statistics/by-state?year=${year}`);
}

// Get top accident-prone states
export function getTopAccidentStates(year = 2024, limit = 10) {
  return apiRequest(
    `/statistics/top-states?year=${year}&limit=${limit}`
  );
}
