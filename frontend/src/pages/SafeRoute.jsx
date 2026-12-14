
import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  useMap,
} from "react-leaflet";

import {
  MapPin,
  Navigation,
  Search,
  Route,
  Clock,
  Gauge,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  LocateFixed,
  ArrowRight,
  LoaderCircle,
  Play,
  Pause,
  Square,
  XCircle,
  Activity,
  History,
  Crosshair,
} from "lucide-react";

import {
  startJourney,
  getMyJourneys,
  recordJourneyPoint,
  getJourneyPoints,
  updateJourney,
  getAccidents,
  getHazardReports,
} from "../services/api";

import "leaflet/dist/leaflet.css";

const INDIA_CENTER = [20.5937, 78.9629];

const NOMINATIM_URL =
  "https://nominatim.openstreetmap.org/search";

const OSRM_URL =
  "https://router.project-osrm.org/route/v1/driving";

const GPS_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 20000,
  maximumAge: 3000,
};

const GPS_MAX_ACCURACY_METRES = 100;
const GPS_MIN_RECORD_INTERVAL_MS = 5000;
const ROUTE_SAFETY_DISTANCE_METRES = 300;

// --------------------------------------------------
// General helpers
// --------------------------------------------------

function getErrorMessage(error, fallback = "Something went wrong.") {
  if (typeof error === "string") return error;
  return error?.message || fallback;
}

function unwrapResponse(response) {
  if (!response) return response;

  if (response.journey) return response.journey;

  if (response.data && !response.id) {
    return response.data;
  }

  return response;
}

function extractArray(response) {
  const result = unwrapResponse(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.journeys)) return result.journeys;
  if (Array.isArray(result?.points)) return result.points;

  return [];
}

function formatDistance(metres) {
  if (!Number.isFinite(Number(metres))) return "--";

  if (metres >= 1000) {
    return `${(metres / 1000).toFixed(1)} km`;
  }

  return `${Math.round(metres)} m`;
}

function formatDuration(seconds) {
  const totalMinutes = Math.max(
    0,
    Math.round(Number(seconds) || 0) / 60
  );

  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.floor(totalMinutes % 60);

  if (hours > 0) {
    return `${hours} hr ${minutes} min`;
  }

  return `${minutes} min`;
}

function formatSpeed(metresPerSecond) {
  if (
    metresPerSecond == null ||
    !Number.isFinite(Number(metresPerSecond))
  ) {
    return "--";
  }

  return `${(Number(metresPerSecond) * 3.6).toFixed(1)} km/h`;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString();
}

function formatStatus(status) {
  const labels = {
    active: "Active",
    paused: "Paused",
    completed: "Completed",
    cancelled: "Cancelled",
    pending: "Pending",
  };

  return labels[status] || status || "Unknown";
}

function calculateDistanceBetweenPoints(first, second) {
  const earthRadius = 6371000;

  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(
    second.latitude - first.latitude
  );

  const longitudeDifference = toRadians(
    second.longitude - first.longitude
  );

  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function calculateTrackedDistance(points) {
  if (!Array.isArray(points) || points.length < 2) return 0;

  let total = 0;

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];

    total += calculateDistanceBetweenPoints(
      previous,
      current
    );
  }

  return total;
}

// --------------------------------------------------
// Route safety calculations
// --------------------------------------------------

function isValidGeoPoint(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

// Approximate distance from a location to the nearest
// segment of the selected route. Used for map filtering.
function distanceFromRouteMeters(point, geometry) {
  if (
    !isValidGeoPoint(point?.latitude, point?.longitude) ||
    !Array.isArray(geometry) ||
    geometry.length < 2
  ) {
    return Infinity;
  }

  const latitude = Number(point.latitude);
  const longitude = Number(point.longitude);

  const metersPerDegreeLatitude = 111320;

  const metersPerDegreeLongitude =
    111320 * Math.cos((latitude * Math.PI) / 180);

  let minimumDistance = Infinity;

  for (let index = 0; index < geometry.length - 1; index += 1) {
    const first = geometry[index];
    const second = geometry[index + 1];

    if (
      !Array.isArray(first) ||
      !Array.isArray(second) ||
      !isValidGeoPoint(first[0], first[1]) ||
      !isValidGeoPoint(second[0], second[1])
    ) {
      continue;
    }

    const ax =
      (Number(first[1]) - longitude) *
      metersPerDegreeLongitude;

    const ay =
      (Number(first[0]) - latitude) *
      metersPerDegreeLatitude;

    const bx =
      (Number(second[1]) - longitude) *
      metersPerDegreeLongitude;

    const by =
      (Number(second[0]) - latitude) *
      metersPerDegreeLatitude;

    const segmentX = bx - ax;
    const segmentY = by - ay;

    const segmentLengthSquared =
      segmentX * segmentX + segmentY * segmentY;

    let position = 0;

    if (segmentLengthSquared > 0) {
      position =
        -(ax * segmentX + ay * segmentY) /
        segmentLengthSquared;
    }

    position = Math.max(0, Math.min(1, position));

    const closestX = ax + position * segmentX;
    const closestY = ay + position * segmentY;

    const distance = Math.sqrt(
      closestX * closestX + closestY * closestY
    );

    minimumDistance = Math.min(minimumDistance, distance);
  }

  return minimumDistance;
}

// Search for locations using OpenStreetMap Nominatim.
async function searchPlaces(query) {
  const url = new URL(NOMINATIM_URL);

  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "in");

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      "Location search is temporarily unavailable. Please try again."
    );
  }

  const data = await response.json();

  return data
    .map((place) => ({
      name: place.display_name,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
    }))
    .filter(
      (place) =>
        isValidGeoPoint(place.latitude, place.longitude)
    );
}

// --------------------------------------------------
// Map components
// --------------------------------------------------

function MapBounds({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    if (!coordinates?.length) return;

    if (coordinates.length === 1) {
      map.setView(coordinates[0], 13);
    } else {
      map.fitBounds(coordinates, {
        padding: [45, 45],
        maxZoom: 15,
      });
    }
  }, [coordinates, map]);

  return null;
}

function MapFollow({ position, enabled }) {
  const map = useMap();

  useEffect(() => {
    if (!enabled || !position) return;

    map.setView(
      [position.latitude, position.longitude],
      Math.max(map.getZoom(), 15),
      { animate: true }
    );
  }, [position, enabled, map]);

  return null;
}

// --------------------------------------------------
// Location search component
// --------------------------------------------------

function LocationSearch({
  label,
  value,
  onChange,
  onSearch,
  onSelect,
  candidates,
  loading,
  placeholder,
  error,
  gpsButton,
  disabled = false,
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <MapPin
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onSearch();
              }
            }}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-100 disabled:opacity-70"
          />
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={disabled || loading || !value.trim()}
          title="Search location suggestions"
          className="flex shrink-0 items-center justify-center rounded-xl bg-[#10213D] px-4 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Search size={19} />
          )}
        </button>
      </div>

      {gpsButton}

      {error && (
        <p className="flex items-start gap-2 text-xs leading-5 text-red-600">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      {candidates.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <p className="border-b border-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
            Select the correct location (required)
          </p>

          {candidates.map((place, index) => (
            <button
              type="button"
              key={`${place.latitude}-${place.longitude}-${index}`}
              onClick={() => onSelect(place)}
              className="flex w-full items-start gap-3 border-b border-slate-100 px-3 py-3 text-left last:border-0 hover:bg-blue-50"
            >
              <MapPin
                size={16}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <span className="text-xs leading-5 text-slate-700">
                {place.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// Main SafeRoute page
// --------------------------------------------------

export default function SafeRoute() {
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");

  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);

  const [originCandidates, setOriginCandidates] = useState([]);
  const [destinationCandidates, setDestinationCandidates] = useState([]);

  const [originLoading, setOriginLoading] = useState(false);
  const [destinationLoading, setDestinationLoading] = useState(false);

  const [originError, setOriginError] = useState("");
  const [destinationError, setDestinationError] = useState("");
  const [routeError, setRouteError] = useState("");

  const [gpsLoading, setGpsLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);

  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(0);

  const [routeMessage, setRouteMessage] = useState("");

  // Route safety information.
  const [routeSafetyHazards, setRouteSafetyHazards] = useState([]);
  const [routeSafetyAccidents, setRouteSafetyAccidents] = useState([]);
  const [safetyLoading, setSafetyLoading] = useState(false);
  const [safetyError, setSafetyError] = useState("");

  // Journey tracking state.
  const [journey, setJourney] = useState(null);
  const [journeyPoints, setJourneyPoints] = useState([]);
  const [journeyHistory, setJourneyHistory] = useState([]);

  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [journeyLoading, setJourneyLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  const [trackingError, setTrackingError] = useState("");
  const [trackingMessage, setTrackingMessage] = useState("");

  const [liveLocation, setLiveLocation] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Refs prevent duplicate GPS watchers and overlapping API requests.
  const watchIdRef = useRef(null);
  const pointQueueRef = useRef(Promise.resolve());
  const lastQueuedTimestampRef = useRef(0);
  const mountedRef = useRef(true);

  const journeyLocked =
    journey?.status === "active" ||
    journey?.status === "paused";

  // --------------------------------------------------
  // Journey history and recovery
  // --------------------------------------------------

  const refreshJourneyHistory = async () => {
    try {
      const response = await getMyJourneys(0, 20);
      const records = extractArray(response);

      setJourneyHistory(records);
      setHistoryError("");

      return records;
    } catch (error) {
      setHistoryError(
        getErrorMessage(
          error,
          "Unable to load journey history. Please sign in again if needed."
        )
      );

      return [];
    }
  };

  useEffect(() => {
    mountedRef.current = true;

    const loadPreviousJourney = async () => {
      setHistoryLoading(true);

      try {
        const records = await refreshJourneyHistory();

        if (!mountedRef.current) return;

        const unfinished = records.find(
          (item) =>
            item.status === "active" ||
            item.status === "paused"
        );

        if (unfinished) {
          setJourney(unfinished);

          setElapsedSeconds(
            Number(unfinished.duration_seconds) || 0
          );

          setOrigin({
            name: unfinished.origin_name,
            latitude: Number(unfinished.origin_latitude),
            longitude: Number(unfinished.origin_longitude),
          });

          setDestination({
            name: unfinished.destination_name,
            latitude: Number(unfinished.destination_latitude),
            longitude: Number(unfinished.destination_longitude),
          });

          setOriginQuery(unfinished.origin_name);
          setDestinationQuery(unfinished.destination_name);

          if (unfinished.route_geometry) {
            try {
              const geometry = JSON.parse(
                unfinished.route_geometry
              );

              if (
                Array.isArray(geometry) &&
                geometry.length > 0
              ) {
                setRoutes([
                  {
                    id: 0,
                    distance:
                      Number(unfinished.planned_distance_m) || 0,
                    duration: 0,
                    geometry,
                  },
                ]);

                setSelectedRoute(0);
              }
            } catch {
              setTrackingError(
                "The saved route geometry could not be restored. Your journey record is still available."
              );
            }
          }

          try {
            const pointResponse = await getJourneyPoints(
              unfinished.id
            );

            const savedPoints = extractArray(pointResponse).sort(
              (a, b) =>
                new Date(a.recorded_at).getTime() -
                new Date(b.recorded_at).getTime()
            );

            if (mountedRef.current) {
              setJourneyPoints(savedPoints);

              const lastPoint = savedPoints.at(-1);

              if (lastPoint) {
                setLiveLocation({
                  latitude: Number(lastPoint.latitude),
                  longitude: Number(lastPoint.longitude),
                  accuracy: lastPoint.accuracy_m,
                  speed: lastPoint.speed_mps,
                });
              }
            }
          } catch (error) {
            if (mountedRef.current) {
              setTrackingError(
                getErrorMessage(
                  error,
                  "Unable to load saved GPS points."
                )
              );
            }
          }

          if (mountedRef.current) {
            setTrackingMessage(
              unfinished.status === "active"
                ? "An active journey was found. Press Reconnect GPS to continue recording your location."
                : "A paused journey was found. Press Resume Journey when you are ready."
            );
          }
        }
      } finally {
        if (mountedRef.current) {
          setHistoryLoading(false);
        }
      }
    };

    loadPreviousJourney();

    return () => {
      mountedRef.current = false;

      if (
        watchIdRef.current !== null &&
        navigator.geolocation
      ) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  // Update elapsed journey duration while active.
  useEffect(() => {
    if (journey?.status !== "active") return undefined;

    const timer = window.setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [journey?.status]);

  // --------------------------------------------------
  // GPS tracking
  // --------------------------------------------------

  const stopGPSWatch = () => {
    if (
      watchIdRef.current !== null &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setIsTracking(false);
  };

  const startGPSWatch = (journeyId) => {
    if (!navigator.geolocation) {
      setTrackingError(
        "Your browser does not support GPS location."
      );
      return false;
    }

    if (watchIdRef.current !== null) {
      return true;
    }

    setTrackingError("");
    setTrackingMessage("Waiting for an accurate GPS location...");

    try {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          if (!mountedRef.current) return;

          const coordinates = position.coords;

          const current = {
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            accuracy: coordinates.accuracy,
            speed: coordinates.speed,
            timestamp: position.timestamp || Date.now(),
          };

          setLiveLocation(current);

          if (
            !Number.isFinite(current.latitude) ||
            !Number.isFinite(current.longitude)
          ) {
            setTrackingError(
              "The browser returned invalid GPS coordinates."
            );
            return;
          }

          if (
            !Number.isFinite(current.accuracy) ||
            current.accuracy > GPS_MAX_ACCURACY_METRES
          ) {
            setTrackingMessage(
              `GPS accuracy is currently ${Math.round(
                current.accuracy || 0
              )} m. Waiting for accuracy of ${GPS_MAX_ACCURACY_METRES} m or better before saving this point.`
            );
            return;
          }

          if (
            current.timestamp -
              lastQueuedTimestampRef.current <
            GPS_MIN_RECORD_INTERVAL_MS
          ) {
            return;
          }

          lastQueuedTimestampRef.current = current.timestamp;

          const payload = {
            latitude: current.latitude,
            longitude: current.longitude,
            accuracy_m: current.accuracy,
            speed_mps:
              Number.isFinite(current.speed) &&
              current.speed >= 0 &&
              current.speed <= 100
                ? current.speed
                : null,
            recorded_at: new Date(
              current.timestamp
            ).toISOString(),
          };

          // Queue point uploads so requests are saved in order.
          pointQueueRef.current = pointQueueRef.current
            .then(async () => {
              const savedPoint = await recordJourneyPoint(
                journeyId,
                payload
              );

              if (!mountedRef.current) return;

              const point = unwrapResponse(savedPoint);

              setJourneyPoints((previous) =>
                [...previous, point || payload].slice(-2000)
              );

              setTrackingError("");
              setTrackingMessage(
                "GPS location is being recorded successfully."
              );
            })
            .catch((error) => {
              if (!mountedRef.current) return;

              setTrackingError(
                getErrorMessage(
                  error,
                  "Unable to save this GPS point."
                )
              );
            });
        },
        (error) => {
          if (!mountedRef.current) return;

          const messages = {
            1: "GPS permission was denied. Allow location access in your browser.",
            2: "Your current GPS location is unavailable.",
            3: "GPS request timed out. Move to an area with better GPS reception.",
          };

          setTrackingError(
            messages[error.code] ||
              "GPS tracking encountered an error."
          );

          setTrackingMessage(
            "GPS tracking is not currently recording new locations."
          );

          stopGPSWatch();
        },
        GPS_OPTIONS
      );

      watchIdRef.current = watchId;
      setIsTracking(true);
      setTrackingMessage("GPS tracking is active.");

      return true;
    } catch (error) {
      setTrackingError(
        getErrorMessage(error, "Unable to start GPS tracking.")
      );

      return false;
    }
  };

  // --------------------------------------------------
  // Location search
  // --------------------------------------------------

  const searchOrigin = async () => {
    if (!originQuery.trim() || journeyLocked) return;

    setOrigin(null);
    setOriginLoading(true);
    setOriginError("");
    setOriginCandidates([]);
    setRoutes([]);
    setRouteError("");
    setRouteMessage("");

    try {
      const results = await searchPlaces(originQuery.trim());

      if (!results.length) {
        setOriginError("No matching starting location found.");
      } else {
        setOriginCandidates(results);
      }
    } catch (error) {
      setOriginError(getErrorMessage(error));
    } finally {
      setOriginLoading(false);
    }
  };

  const searchDestination = async () => {
    if (!destinationQuery.trim() || journeyLocked) return;

    setDestination(null);
    setDestinationLoading(true);
    setDestinationError("");
    setDestinationCandidates([]);
    setRoutes([]);
    setRouteError("");
    setRouteMessage("");

    try {
      const results = await searchPlaces(
        destinationQuery.trim()
      );

      if (!results.length) {
        setDestinationError("No matching destination found.");
      } else {
        setDestinationCandidates(results);
      }
    } catch (error) {
      setDestinationError(getErrorMessage(error));
    } finally {
      setDestinationLoading(false);
    }
  };

  const selectOrigin = (place) => {
    if (journeyLocked) return;

    setOrigin(place);
    setOriginQuery(place.name);
    setOriginCandidates([]);
    setOriginError("");
    setRoutes([]);
    setRouteError("");
    setRouteMessage("");
  };

  const selectDestination = (place) => {
    if (journeyLocked) return;

    setDestination(place);
    setDestinationQuery(place.name);
    setDestinationCandidates([]);
    setDestinationError("");
    setRoutes([]);
    setRouteError("");
    setRouteMessage("");
  };

  const detectGPS = () => {
    if (journeyLocked) return;

    setOriginError("");
    setRouteError("");

    if (!navigator.geolocation) {
      setOriginError(
        "Your browser does not support GPS location."
      );
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const place = {
          name: "Current GPS Location",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        setOrigin(place);

        setOriginQuery(
          `Current GPS Location (${place.latitude.toFixed(
            5
          )}, ${place.longitude.toFixed(5)})`
        );

        setOriginCandidates([]);
        setRoutes([]);
        setRouteMessage("");
        setRouteError("");
        setGpsLoading(false);
      },
      (error) => {
        const messages = {
          1: "GPS permission was denied. Allow location access in Chrome.",
          2: "Your current location is unavailable. Please try again.",
          3: "GPS request timed out. Please try again.",
        };

        setOriginError(
          messages[error.code] ||
            "Unable to detect your GPS location."
        );

        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // --------------------------------------------------
  // Route calculation
  // --------------------------------------------------

  const calculateRoutes = async () => {
    if (journeyLocked) return;

    if (!origin) {
      setRouteError(
        "Please search for and select a starting location, or use your current GPS location."
      );
      return;
    }

    if (!destination) {
      setRouteError(
        "Please search for and select a destination from the suggestions."
      );
      return;
    }

    if (
      !isValidGeoPoint(origin.latitude, origin.longitude) ||
      !isValidGeoPoint(
        destination.latitude,
        destination.longitude
      )
    ) {
      setRouteError(
        "Invalid location coordinates. Please select the locations again."
      );
      return;
    }

    if (
      origin.latitude === destination.latitude &&
      origin.longitude === destination.longitude
    ) {
      setRouteError(
        "Starting location and destination cannot be the same."
      );
      return;
    }

    setRouteLoading(true);
    setRouteError("");
    setRouteMessage("");
    setRoutes([]);
    setSelectedRoute(0);

    try {
      const coordinates = [
        `${origin.longitude},${origin.latitude}`,
        `${destination.longitude},${destination.latitude}`,
      ].join(";");

      const url = new URL(`${OSRM_URL}/${coordinates}`);

      url.searchParams.set("overview", "full");
      url.searchParams.set("geometries", "geojson");
      url.searchParams.set("alternatives", "true");
      url.searchParams.set("steps", "false");

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(
          "Routing service is temporarily unavailable. Please try again."
        );
      }

      const data = await response.json();

      if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error(
          "No driving route was found between these selected locations."
        );
      }

      const formattedRoutes = data.routes
        .filter(
          (route) =>
            route.geometry?.coordinates?.length > 0 &&
            Number.isFinite(route.distance) &&
            Number.isFinite(route.duration)
        )
        .map((route, index) => ({
          id: index,
          distance: route.distance,
          duration: route.duration,
          geometry: route.geometry.coordinates.map(
            ([longitude, latitude]) => [
              latitude,
              longitude,
            ]
          ),
        }));

      if (!formattedRoutes.length) {
        throw new Error(
          "The routing service returned no usable road routes."
        );
      }

      setRoutes(formattedRoutes);
      setSelectedRoute(0);

      setRouteMessage(
        `${formattedRoutes.length} road route option(s) found.`
      );
    } catch (error) {
      setRouteError(
        getErrorMessage(
          error,
          "Unable to calculate routes. Please try again."
        )
      );
    } finally {
      setRouteLoading(false);
    }
  };

  const selected = routes[selectedRoute];
  const selectedGeometry = selected?.geometry;

  // --------------------------------------------------
  // Load route safety information
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadRouteSafetyData = async () => {
      if (
        !Array.isArray(selectedGeometry) ||
        selectedGeometry.length < 2
      ) {
        setRouteSafetyHazards([]);
        setRouteSafetyAccidents([]);
        setSafetyError("");
        setSafetyLoading(false);
        return;
      }

      setSafetyLoading(true);
      setSafetyError("");

      try {
        const results = await Promise.allSettled([
          getHazardReports(0, 200),
          getAccidents(),
        ]);

        if (cancelled) return;

        const errors = [];

        // Only Verified hazard reports are shown.
        if (results[0].status === "fulfilled") {
          const hazardRecords = extractArray(
            results[0].value
          );

          const nearbyHazards = hazardRecords.filter(
            (report) => {
              if (
                String(report.status || "").toLowerCase() !==
                "verified"
              ) {
                return false;
              }

              if (
                !isValidGeoPoint(
                  report.latitude,
                  report.longitude
                )
              ) {
                return false;
              }

              return (
                distanceFromRouteMeters(
                  report,
                  selectedGeometry
                ) <= ROUTE_SAFETY_DISTANCE_METRES
              );
            }
          );

          setRouteSafetyHazards(nearbyHazards);
        } else {
          setRouteSafetyHazards([]);
          errors.push(
            "Verified hazard reports could not be loaded."
          );
        }

        // Only verified accident records with valid coordinates
        // are displayed. These are historical records, not live hazards.
        if (results[1].status === "fulfilled") {
          const accidentRecords = extractArray(
            results[1].value
          );

          const nearbyAccidents = accidentRecords.filter(
            (accident) => {
              if (
                String(
                  accident.verification_status || ""
                ).toLowerCase() !== "verified"
              ) {
                return false;
              }

              if (
                !isValidGeoPoint(
                  accident.latitude,
                  accident.longitude
                )
              ) {
                return false;
              }

              return (
                distanceFromRouteMeters(
                  accident,
                  selectedGeometry
                ) <= ROUTE_SAFETY_DISTANCE_METRES
              );
            }
          );

          setRouteSafetyAccidents(nearbyAccidents);
        } else {
          setRouteSafetyAccidents([]);
          errors.push(
            "Historical accident information could not be loaded."
          );
        }

        setSafetyError(errors.join(" "));
      } catch {
        if (cancelled) return;

        setSafetyError(
          "Unable to load route safety information."
        );

        setRouteSafetyHazards([]);
        setRouteSafetyAccidents([]);
      } finally {
        if (!cancelled) {
          setSafetyLoading(false);
        }
      }
    };

    loadRouteSafetyData();

    return () => {
      cancelled = true;
    };
  }, [selectedGeometry]);

  // --------------------------------------------------
  // Map and journey calculations
  // --------------------------------------------------

  const mapCoordinates = useMemo(() => {
    if (selected) return selected.geometry;

    const points = [];

    if (origin) {
      points.push([origin.latitude, origin.longitude]);
    }

    if (destination) {
      points.push([
        destination.latitude,
        destination.longitude,
      ]);
    }

    return points;
  }, [origin, destination, selected]);

  const trackedCoordinates = useMemo(
    () =>
      journeyPoints
        .filter((point) =>
          isValidGeoPoint(point.latitude, point.longitude)
        )
        .map((point) => [
          Number(point.latitude),
          Number(point.longitude),
        ]),
    [journeyPoints]
  );

  const trackedDistance = useMemo(
    () => calculateTrackedDistance(journeyPoints),
    [journeyPoints]
  );

  // --------------------------------------------------
  // Journey controls
  // --------------------------------------------------

  const handleStartJourney = async () => {
    if (!origin || !destination || !selected) {
      setTrackingError(
        "Select an origin, destination and calculated route before starting a journey."
      );
      return;
    }

    if (journeyLocked) {
      setTrackingError(
        "Complete or cancel the current journey before starting another."
      );
      return;
    }

    if (!navigator.geolocation) {
      setTrackingError(
        "Your browser does not support GPS tracking."
      );
      return;
    }

    const confirmed = window.confirm(
      "Start live GPS journey tracking? Your location will be recorded in your RoadGuard account while tracking is active."
    );

    if (!confirmed) return;

    setJourneyLoading(true);
    setTrackingError("");
    setTrackingMessage("");

    try {
      const payload = {
        origin_name: origin.name,
        origin_latitude: origin.latitude,
        origin_longitude: origin.longitude,

        destination_name: destination.name,
        destination_latitude: destination.latitude,
        destination_longitude: destination.longitude,

        route_geometry: JSON.stringify(selected.geometry),
        planned_distance_m: selected.distance,
      };

      const response = await startJourney(payload);
      const created = unwrapResponse(response);

      if (!created?.id) {
        throw new Error(
          "The backend did not return a valid journey ID."
        );
      }

      setJourney(created);
      setJourneyPoints([]);
      setElapsedSeconds(
        Number(created.duration_seconds) || 0
      );
      setLiveLocation(null);
      lastQueuedTimestampRef.current = 0;
      pointQueueRef.current = Promise.resolve();

      const started = startGPSWatch(created.id);

      if (!started) {
        setTrackingMessage(
          "Journey created, but GPS tracking could not start. Check browser location permissions and reconnect."
        );
      }

      await refreshJourneyHistory();
    } catch (error) {
      setTrackingError(
        getErrorMessage(
          error,
          "Unable to start your journey. Please check your login and backend connection."
        )
      );
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleReconnectGPS = () => {
    if (!journey?.id || journey.status !== "active") return;

    if (startGPSWatch(journey.id)) {
      lastQueuedTimestampRef.current = 0;
      setTrackingError("");
    }
  };

  const handlePauseJourney = async () => {
    if (!journey?.id || journey.status !== "active") return;

    setJourneyLoading(true);
    setTrackingError("");

    stopGPSWatch();

    try {
      await pointQueueRef.current;

      const response = await updateJourney(
        journey.id,
        "paused"
      );

      const updated = unwrapResponse(response);

      setJourney((previous) => ({
        ...previous,
        ...(updated || {}),
        status: "paused",
      }));

      if (Number.isFinite(Number(updated?.duration_seconds))) {
        setElapsedSeconds(Number(updated.duration_seconds));
      }

      setTrackingMessage(
        "Journey paused. GPS recording has stopped."
      );

      await refreshJourneyHistory();
    } catch (error) {
      setTrackingError(
        getErrorMessage(error, "Unable to pause this journey.")
      );

      startGPSWatch(journey.id);
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleResumeJourney = async () => {
    if (!journey?.id || journey.status !== "paused") return;

    if (!navigator.geolocation) {
      setTrackingError(
        "Your browser does not support GPS tracking."
      );
      return;
    }

    setJourneyLoading(true);
    setTrackingError("");

    try {
      const response = await updateJourney(
        journey.id,
        "active"
      );

      const updated = unwrapResponse(response);

      setJourney((previous) => ({
        ...previous,
        ...(updated || {}),
        status: "active",
      }));

      lastQueuedTimestampRef.current = 0;

      const started = startGPSWatch(journey.id);

      if (!started) {
        setTrackingMessage(
          "Journey resumed, but GPS could not connect. Press Reconnect GPS to try again."
        );
      }

      await refreshJourneyHistory();
    } catch (error) {
      setTrackingError(
        getErrorMessage(error, "Unable to resume this journey.")
      );
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleCompleteJourney = async () => {
    if (!journey?.id || journey.status !== "active") return;

    const confirmed = window.confirm(
      "Complete this journey? GPS tracking will stop and the journey will be saved as completed."
    );

    if (!confirmed) return;

    setJourneyLoading(true);
    setTrackingError("");

    stopGPSWatch();

    try {
      await pointQueueRef.current;

      const response = await updateJourney(
        journey.id,
        "completed"
      );

      const updated = unwrapResponse(response);

      setJourney((previous) => ({
        ...previous,
        ...(updated || {}),
        status: "completed",
      }));

      if (Number.isFinite(Number(updated?.duration_seconds))) {
        setElapsedSeconds(Number(updated.duration_seconds));
      }

      setTrackingMessage(
        "Journey completed successfully. GPS recording has stopped."
      );

      await refreshJourneyHistory();
    } catch (error) {
      setTrackingError(
        getErrorMessage(
          error,
          "Unable to complete this journey."
        )
      );

      startGPSWatch(journey.id);
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleCancelJourney = async () => {
    if (!journey?.id || !journeyLocked) return;

    const confirmed = window.confirm(
      "Cancel this journey? The journey will be marked as cancelled and GPS recording will stop."
    );

    if (!confirmed) return;

    setJourneyLoading(true);
    setTrackingError("");

    stopGPSWatch();

    try {
      await pointQueueRef.current;

      const response = await updateJourney(
        journey.id,
        "cancelled"
      );

      const updated = unwrapResponse(response);

      setJourney((previous) => ({
        ...previous,
        ...(updated || {}),
        status: "cancelled",
      }));

      setTrackingMessage(
        "Journey cancelled. GPS recording has stopped."
      );

      await refreshJourneyHistory();
    } catch (error) {
      setTrackingError(
        getErrorMessage(
          error,
          "Unable to cancel this journey."
        )
      );

      if (journey.status === "active") {
        startGPSWatch(journey.id);
      }
    } finally {
      setJourneyLoading(false);
    }
  };

  // --------------------------------------------------
  // Reset route form
  // --------------------------------------------------

  const resetRoute = () => {
    if (journeyLocked) return;

    setOrigin(null);
    setDestination(null);

    setOriginQuery("");
    setDestinationQuery("");

    setOriginCandidates([]);
    setDestinationCandidates([]);

    setOriginError("");
    setDestinationError("");
    setRouteError("");

    setRouteMessage("");
    setRoutes([]);
    setSelectedRoute(0);

    setRouteSafetyHazards([]);
    setRouteSafetyAccidents([]);
    setSafetyError("");
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F5F8FC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page heading */}
        <section>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
            <Navigation size={16} />
            Intelligent Navigation
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#10213D] sm:text-3xl">
                Smart Safe Route
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Find driving routes, compare available alternatives,
                view verified road safety information and track
                your journey using GPS.
              </p>
            </div>

            <button
              type="button"
              onClick={resetRoute}
              disabled={journeyLocked}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw size={16} />
              Clear route
            </button>
          </div>
        </section>

        {/* Journey planner and map */}
        <section className="grid gap-5 lg:grid-cols-[0.9fr_1.5fr]">

          {/* Search panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Route size={22} />
              </div>

              <div>
                <h2 className="font-bold text-[#10213D]">
                  Plan your journey
                </h2>
                <p className="text-xs text-slate-500">
                  Enter your starting point and destination
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <LocationSearch
                label="Starting location"
                value={originQuery}
                disabled={journeyLocked}
                onChange={(value) => {
                  setOriginQuery(value);
                  setOrigin(null);
                  setOriginCandidates([]);
                  setOriginError("");
                  setRoutes([]);
                  setRouteError("");
                  setRouteMessage("");
                }}
                onSearch={searchOrigin}
                onSelect={selectOrigin}
                candidates={originCandidates}
                loading={originLoading}
                placeholder="Enter starting location"
                error={originError}
                gpsButton={
                  <button
                    type="button"
                    onClick={detectGPS}
                    disabled={gpsLoading || journeyLocked}
                    className="inline-flex items-center gap-2 text-xs font-bold text-cyan-700 hover:text-blue-800 disabled:opacity-50"
                  >
                    {gpsLoading ? (
                      <LoaderCircle
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <LocateFixed size={15} />
                    )}
                    Use my current GPS location
                  </button>
                }
              />

              <div className="ml-5 h-5 border-l-2 border-dashed border-slate-200" />

              <LocationSearch
                label="Destination"
                value={destinationQuery}
                disabled={journeyLocked}
                onChange={(value) => {
                  setDestinationQuery(value);
                  setDestination(null);
                  setDestinationCandidates([]);
                  setDestinationError("");
                  setRoutes([]);
                  setRouteError("");
                  setRouteMessage("");
                }}
                onSearch={searchDestination}
                onSelect={selectDestination}
                candidates={destinationCandidates}
                loading={destinationLoading}
                placeholder="Where do you want to go?"
                error={destinationError}
              />

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                Search for each location and select the correct result.
                You can also use your current GPS location as the starting point.
              </div>

              <button
                type="button"
                onClick={calculateRoutes}
                disabled={
                  journeyLocked ||
                  routeLoading ||
                  !origin ||
                  !destination
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {routeLoading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Calculating road routes...
                  </>
                ) : (
                  <>
                    <Navigation size={18} />
                    Find Safe Routes
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

              {routeError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />
                  {routeError}
                </div>
              )}

              {routeMessage && routes.length > 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  {routeMessage}
                </div>
              )}

              {origin?.accuracy != null && (
                <p className="text-xs text-slate-500">
                  Starting GPS accuracy: approximately{" "}
                  {Math.round(origin.accuracy)} metres.
                </p>
              )}
            </div>
          </div>

          {/* Interactive map */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-[#10213D]">
                  Journey Map
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  OpenStreetMap road network, GPS tracking and verified safety records
                </p>
              </div>

              <span className="rounded-lg bg-cyan-50 p-2.5 text-cyan-700">
                <MapPin size={19} />
              </span>
            </div>

            <div className="h-[350px] sm:h-[430px]">
              <MapContainer
                center={INDIA_CENTER}
                zoom={5}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Planned routes */}
                {routes.map((route) => (
                  <Polyline
                    key={route.id}
                    positions={route.geometry}
                    pathOptions={{
                      color:
                        route.id === selectedRoute
                          ? "#2563EB"
                          : "#94A3B8",
                      weight:
                        route.id === selectedRoute ? 7 : 4,
                      opacity:
                        route.id === selectedRoute ? 0.95 : 0.55,
                      dashArray:
                        route.id === selectedRoute ? null : "8 8",
                    }}
                  />
                ))}

                {/* Actual GPS path */}
                {trackedCoordinates.length > 1 && (
                  <Polyline
                    positions={trackedCoordinates}
                    pathOptions={{
                      color: "#0891B2",
                      weight: 5,
                      opacity: 0.9,
                    }}
                  />
                )}

                {/* Verified road hazard markers */}
                {routeSafetyHazards.map((hazard) => (
                  <CircleMarker
                    key={`hazard-${hazard.id}`}
                    center={[
                      Number(hazard.latitude),
                      Number(hazard.longitude),
                    ]}
                    radius={8}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 2,
                      fillColor: "#EA580C",
                      fillOpacity: 0.95,
                    }}
                  >
                    <Popup>
                      <div className="min-w-[170px] text-sm">
                        <strong className="text-orange-700">
                          Verified Road Hazard
                        </strong>

                        <p className="mt-1 font-semibold">
                          {hazard.category}
                        </p>

                        <p className="mt-1">
                          {hazard.description}
                        </p>

                        {hazard.location_text && (
                          <p className="mt-1 text-slate-500">
                            {hazard.location_text}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-emerald-700">
                          Status: Verified
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

                {/* Verified historical accident markers */}
                {routeSafetyAccidents.map((accident) => (
                  <CircleMarker
                    key={`accident-${accident.id}`}
                    center={[
                      Number(accident.latitude),
                      Number(accident.longitude),
                    ]}
                    radius={8}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 2,
                      fillColor: "#7C3AED",
                      fillOpacity: 0.95,
                    }}
                  >
                    <Popup>
                      <div className="min-w-[170px] text-sm">
                        <strong className="text-purple-700">
                          Historical Accident Record
                        </strong>

                        <p className="mt-1 font-semibold">
                          {accident.accident_type || "Accident"}
                        </p>

                        {accident.severity && (
                          <p className="mt-1">
                            Severity: {accident.severity}
                          </p>
                        )}

                        {accident.location && (
                          <p className="mt-1">
                            Location: {accident.location}
                          </p>
                        )}

                        {accident.accident_date && (
                          <p className="mt-1">
                            Date:{" "}
                            {String(accident.accident_date).slice(0, 10)}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-purple-700">
                          Verified historical record
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}

                {/* Start marker */}
                {origin && (
                  <CircleMarker
                    center={[
                      origin.latitude,
                      origin.longitude,
                    ]}
                    radius={9}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 3,
                      fillColor: "#16A34A",
                      fillOpacity: 1,
                    }}
                  >
                    <Popup>Starting location</Popup>
                  </CircleMarker>
                )}

                {/* Destination marker */}
                {destination && (
                  <CircleMarker
                    center={[
                      destination.latitude,
                      destination.longitude,
                    ]}
                    radius={9}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 3,
                      fillColor: "#DC2626",
                      fillOpacity: 1,
                    }}
                  >
                    <Popup>Destination</Popup>
                  </CircleMarker>
                )}

                {/* Current GPS marker */}
                {liveLocation && (
                  <CircleMarker
                    center={[
                      liveLocation.latitude,
                      liveLocation.longitude,
                    ]}
                    radius={10}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 3,
                      fillColor: "#0891B2",
                      fillOpacity: 1,
                    }}
                  >
                    <Popup>
                      <div className="text-sm">
                        <strong>Current GPS location</strong>
                        <br />
                        Accuracy:{" "}
                        {Math.round(liveLocation.accuracy || 0)} m
                      </div>
                    </Popup>
                  </CircleMarker>
                )}

                <MapBounds coordinates={mapCoordinates} />

                <MapFollow
                  position={liveLocation}
                  enabled={isTracking}
                />
              </MapContainer>
            </div>

            {/* Map legend */}
            <div className="flex flex-wrap gap-4 border-t border-slate-100 px-5 py-3">
              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Start
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                Destination
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-1 w-5 rounded-full bg-blue-600" />
                Planned route
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-1 w-5 rounded-full bg-cyan-600" />
                Recorded GPS path
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                Verified hazard
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
                Historical accident
              </span>
            </div>
          </div>
        </section>

        {/* Route safety information */}
        {routes.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#10213D]">
                  Route Safety Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Verified road reports and historical accident records near your selected route.
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                300 m route proximity
              </span>
            </div>

            {safetyLoading ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                <LoaderCircle
                  size={19}
                  className="animate-spin text-blue-600"
                />

                Loading verified road safety information...
              </div>
            ) : (
              <>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-orange-800">
                      <AlertCircle size={18} />
                      Verified Road Hazards
                    </div>

                    <p className="mt-3 text-3xl font-extrabold text-[#10213D]">
                      {routeSafetyHazards.length}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Verified reports near this route
                    </p>
                  </div>

                  <div className="rounded-xl border border-purple-100 bg-purple-50/60 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-purple-800">
                      <Activity size={18} />
                      Historical Accidents
                    </div>

                    <p className="mt-3 text-3xl font-extrabold text-[#10213D]">
                      {routeSafetyAccidents.length}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Verified geocoded records near this route
                    </p>
                  </div>
                </div>

                {safetyError && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    {safetyError}
                  </div>
                )}

                {!safetyLoading &&
                  !safetyError &&
                  routeSafetyHazards.length === 0 &&
                  routeSafetyAccidents.length === 0 && (
                    <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                      No verified hazards or verified, geocoded historical accident records were found near this route in the records returned by the APIs.
                    </div>
                  )}

                <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4">
                  <span className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                    Verified road hazard
                  </span>

                  <span className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-purple-600" />
                    Historical accident
                  </span>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  These records are informational, not live traffic data or a prediction of accident risk. The display depends on available verified records and their geographic accuracy.
                </p>
              </>
            )}
          </section>
        )}

        {/* Alternative routes */}
        {routes.length > 0 && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#10213D]">
                Available Routes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select a route to view its road path and journey details.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {routes.map((route, index) => (
                <button
                  type="button"
                  key={route.id}
                  disabled={journeyLocked}
                  onClick={() => setSelectedRoute(index)}
                  className={`rounded-2xl border p-5 text-left transition disabled:cursor-not-allowed ${
                    selectedRoute === index
                      ? "border-blue-500 bg-blue-50/60 shadow-md shadow-blue-100"
                      : "border-slate-200 bg-white shadow-sm hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#10213D]">
                      Route {index + 1}
                    </span>

                    {selectedRoute === index && (
                      <span className="rounded-full bg-blue-600 px-3 py-1 text-[10px] font-bold text-white">
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Route size={15} />
                        Distance
                      </div>

                      <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                        {formatDistance(route.distance)}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={15} />
                        Duration
                      </div>

                      <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                        {route.duration > 0
                          ? formatDuration(route.duration)
                          : "Saved route"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      Driving route estimate
                    </span>

                    <ArrowRight
                      size={17}
                      className="text-blue-600"
                    />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Live journey tracking */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <Activity size={22} />
              </div>

              <div>
                <h2 className="font-bold text-[#10213D]">
                  Live GPS Journey Tracking
                </h2>

                <p className="text-xs text-slate-500">
                  Record your actual journey using browser GPS.
                </p>
              </div>
            </div>

            {journey && (
              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                  journey.status === "active"
                    ? "bg-emerald-50 text-emerald-700"
                    : journey.status === "paused"
                      ? "bg-amber-50 text-amber-700"
                      : journey.status === "completed"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" />
                {formatStatus(journey.status)}
              </span>
            )}
          </div>

          {!selected && !journeyLocked && (
            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
              Calculate a route first. You can then start recording your journey.
            </div>
          )}

          {journey && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Actual GPS distance
                </p>

                <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                  {formatDistance(trackedDistance)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Journey duration
                </p>

                <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                  {formatDuration(elapsedSeconds)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Current speed
                </p>

                <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                  {formatSpeed(liveLocation?.speed)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  GPS accuracy
                </p>

                <p className="mt-2 text-xl font-extrabold text-[#10213D]">
                  {liveLocation?.accuracy != null
                    ? `${Math.round(liveLocation.accuracy)} m`
                    : "--"}
                </p>
              </div>
            </div>
          )}

          {liveLocation && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-cyan-100 bg-cyan-50 p-4">
              <Crosshair
                size={19}
                className="mt-0.5 shrink-0 text-cyan-700"
              />

              <div className="min-w-0">
                <p className="text-xs font-bold text-cyan-900">
                  Latest GPS coordinates
                </p>

                <p className="mt-1 break-all text-xs text-cyan-800">
                  Latitude: {liveLocation.latitude.toFixed(6)}
                  {" | "}
                  Longitude: {liveLocation.longitude.toFixed(6)}
                </p>
              </div>
            </div>
          )}

          {trackingMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0"
              />
              {trackingMessage}
            </div>
          )}

          {trackingError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />
              {trackingError}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {!journeyLocked && (
              <button
                type="button"
                onClick={handleStartJourney}
                disabled={
                  journeyLoading ||
                  !selected ||
                  !origin ||
                  !destination
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {journeyLoading ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Play size={17} />
                )}
                Start Journey
              </button>
            )}

            {journey?.status === "active" && !isTracking && (
              <button
                type="button"
                onClick={handleReconnectGPS}
                disabled={journeyLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-cyan-800 disabled:opacity-50"
              >
                <LocateFixed size={17} />
                Reconnect GPS
              </button>
            )}

            {journey?.status === "active" && (
              <>
                <button
                  type="button"
                  onClick={handlePauseJourney}
                  disabled={journeyLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                >
                  <Pause size={17} />
                  Pause Journey
                </button>

                <button
                  type="button"
                  onClick={handleCompleteJourney}
                  disabled={journeyLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Square size={16} />
                  Complete Journey
                </button>
              </>
            )}

            {journey?.status === "paused" && (
              <button
                type="button"
                onClick={handleResumeJourney}
                disabled={journeyLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <Play size={17} />
                Resume Journey
              </button>
            )}

            {journeyLocked && (
              <button
                type="button"
                onClick={handleCancelJourney}
                disabled={journeyLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                <XCircle size={17} />
                Cancel Journey
              </button>
            )}

            {journeyLoading && (
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />
                Updating journey...
              </span>
            )}
          </div>

          {journey && (
            <div className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
              <p>
                Journey ID: <strong>{journey.id}</strong>
              </p>

              <p>
                Started: {formatDate(journey.started_at)}
              </p>

              <p className="mt-1">
                GPS points recorded: {journeyPoints.length}
              </p>

              {isTracking && (
                <p className="mt-1 font-semibold text-emerald-700">
                  GPS watcher is connected.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Journey history */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <History size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#10213D]">
                  Recent Journey History
                </h2>

                <p className="text-xs text-slate-500">
                  Your saved journeys from the RoadGuard account.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={refreshJourneyHistory}
              disabled={historyLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={historyLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {historyError && (
            <div className="mb-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-800">
              {historyError}
            </div>
          )}

          {historyLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Loading journey history...
            </div>
          ) : journeyHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
              <History
                size={26}
                className="mx-auto text-slate-400"
              />

              <p className="mt-3 text-sm font-semibold text-slate-700">
                No saved journeys yet
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Your completed and active journeys will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {journeyHistory.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-[#10213D]">
                      {item.origin_name}
                    </p>

                    <p className="my-1 text-xs text-slate-400">
                      To
                    </p>

                    <p className="break-words text-sm text-slate-700">
                      {item.destination_name}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {formatDate(item.started_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <div>
                      <p className="text-xs text-slate-400">
                        Planned distance
                      </p>

                      <p className="text-sm font-bold text-[#10213D]">
                        {formatDistance(item.planned_distance_m)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        item.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : item.status === "active"
                            ? "bg-blue-50 text-blue-700"
                            : item.status === "paused"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatStatus(item.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Journey information */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <Gauge
              size={21}
              className="mt-0.5 shrink-0 text-blue-700"
            />

            <div>
              <h3 className="text-sm font-bold text-[#10213D]">
                Route calculation
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Distance and travel duration are calculated using
                the available OpenStreetMap road network. These
                are estimates, not live traffic predictions.
              </p>
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-5">
            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <h3 className="text-sm font-bold text-[#10213D]">
                Road safety information
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Only verified hazard reports and verified accident
                records with valid geographic coordinates are shown.
                Historical accidents are informational and are not
                live hazards or predicted accident risk.
              </p>
            </div>
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-4 text-center text-xs leading-5 text-slate-400">
          RoadGuard AI | Mapping by OpenStreetMap | Route calculation
          powered by OSRM. GPS tracking requires browser location permission.
        </footer>
      </div>
    </div>
  );
}
