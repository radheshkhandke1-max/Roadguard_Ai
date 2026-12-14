import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Camera,
  CheckCircle2,
  Crosshair,
  Edit3,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
  Video,
  Clock3,
  WifiOff,
  AlertTriangle,
} from "lucide-react";

import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  createIntersection,
  deactivateIntersection,
  getCurrentUser,
  getIntersections,
  updateIntersection,
  getCameras,
  createCamera,
  updateCamera,
  deactivateCamera,
} from "../services/api";

const INDIA_CENTER = [20.5937, 78.9629];

const EMPTY_FORM = {
  name: "",
  road_name: "",
  location_text: "",
  description: "",
};

const EMPTY_CAMERA_FORM = {
  name: "",
  camera_code: "",
  intersection_id: "",
  owner_name: "",
  owner_contact: "",
  coverage_description: "",
  direction: "",
};

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });
  return null;
}

function MapFocus({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(
        [position.latitude, position.longitude],
        16,
        { duration: 1 }
      );
    }
  }, [position, map]);

  return null;
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusStyle(status) {
  switch (status) {
    case "approved":
    case "online":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "rejected":
    case "offline":
      return "border-red-200 bg-red-50 text-red-700";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}

function StatusBadge({ value }) {
  const label = (value || "unknown").replaceAll("_", " ");
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(value)}`}
    >
      {label}
    </span>
  );
}

function StatCard({ label, value, description, icon: Icon, accent = "blue" }) {
  const accents = {
    blue: "bg-blue-50 text-blue-700",
    cyan: "bg-cyan-50 text-cyan-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#10213D]">
            {value}
          </p>
          {description && (
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
          )}
        </div>
        <span className={`rounded-xl p-3 ${accents[accent] || accents.blue}`}>
          <Icon size={21} />
        </span>
      </div>
    </article>
  );
}

export default function Sightline() {
  // INTERSECTION STATE
  const [intersections, setIntersections] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [position, setPosition] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // CAMERA STATE
  const [cameras, setCameras] = useState([]);
  const [cameraForm, setCameraForm] = useState(EMPTY_CAMERA_FORM);
  const [editingCameraId, setEditingCameraId] = useState(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraSaving, setCameraSaving] = useState(false);
  const [cameraUpdatingId, setCameraUpdatingId] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [cameraSuccess, setCameraSuccess] = useState("");

  const isAdmin = Boolean(currentUser?.is_admin);

  const loadData = useCallback(async (searchTerm = "") => {
    setLoading(true);
    setError("");

    try {
      const [intersectionData, user] = await Promise.all([
        getIntersections(searchTerm),
        getCurrentUser(),
      ]);

      setIntersections(
        Array.isArray(intersectionData) ? intersectionData : []
      );
      setCurrentUser(user);
    } catch (err) {
      setError(err.message || "Unable to load Sightline data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCameras = useCallback(async () => {
    setCameraLoading(true);
    setCameraError("");

    try {
      const data = await getCameras();
      setCameras(Array.isArray(data) ? data : []);
    } catch (err) {
      setCameraError(err.message || "Unable to load camera records.");
    } finally {
      setCameraLoading(false);
    }
  }, []);

  const refreshDashboard = async () => {
    await Promise.all([loadData(search), loadCameras()]);
  };

  useEffect(() => {
    loadData();
    loadCameras();
  }, [loadData, loadCameras]);

  // Dashboard statistics are derived only from records returned by the API.
  const cameraStats = useMemo(() => {
    const count = (status) =>
      cameras.filter((camera) => camera.permission_status === status).length;

    return {
      total: cameras.length,
      approved: count("approved"),
      pending: count("pending"),
      rejected: count("rejected"),
      unknown: cameras.filter(
        (camera) => !camera.connection_status ||
          camera.connection_status === "unknown"
      ).length,
      offline: cameras.filter(
        (camera) => camera.connection_status === "offline"
      ).length,
      online: cameras.filter(
        (camera) => camera.connection_status === "online"
      ).length,
    };
  }, [cameras]);

  // INTERSECTION HANDLERS
  const handleSearch = async (event) => {
    event.preventDefault();
    await loadData(search);
  };

  const handleMapSelect = (coordinates) => {
    setPosition({ ...coordinates, accuracy: null });
    setError("");
    setSuccess("");
  };

  const detectLocation = () => {
    setError("");
    setSuccess("");

    if (!navigator.geolocation) {
      setError("GPS is not supported by this browser.");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
          accuracy: result.coords.accuracy,
        });
        setGpsLoading(false);
      },
      (gpsError) => {
        const messages = {
          1: "Location permission was denied. Please allow location access.",
          2: "Your current location could not be determined.",
          3: "GPS request timed out. Please try again.",
        };

        setError(
          messages[gpsError.code] ||
          "Unable to detect your GPS location."
        );
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setPosition(null);
    setEditingId(null);
  };

  const handleEdit = (intersection) => {
    setEditingId(intersection.id);
    setForm({
      name: intersection.name || "",
      road_name: intersection.road_name || "",
      location_text: intersection.location_text || "",
      description: intersection.description || "",
    });
    setPosition({
      latitude: intersection.latitude,
      longitude: intersection.longitude,
      accuracy: null,
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isAdmin) {
      setError("Only administrators can manage intersections.");
      return;
    }

    if (!position) {
      setError("Please detect GPS or select a point on the map.");
      return;
    }

    if (form.name.trim().length < 2) {
      setError("Intersection name must contain at least 2 characters.");
      return;
    }

    const confirmed = window.confirm(
      editingId
        ? `Save changes to intersection #${editingId}?`
        : "Register this intersection in RoadGuard Sightline?"
    );
    if (!confirmed) return;

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      road_name: form.road_name.trim() || null,
      location_text: form.location_text.trim() || null,
      description: form.description.trim() || null,
      latitude: position.latitude,
      longitude: position.longitude,
    };

    try {
      if (editingId) {
        await updateIntersection(editingId, payload);
        setSuccess("Intersection updated successfully.");
      } else {
        await createIntersection(payload);
        setSuccess("Intersection registered successfully.");
      }

      resetForm();
      await loadData(search);
    } catch (err) {
      setError(err.message || "Unable to save intersection.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (intersection) => {
    const confirmed = window.confirm(
      `Deactivate "${intersection.name}"? It will no longer appear in the active intersection list.`
    );
    if (!confirmed) return;

    setUpdatingId(intersection.id);
    setError("");
    setSuccess("");

    try {
      await deactivateIntersection(intersection.id);
      setSuccess(`${intersection.name} was deactivated successfully.`);

      if (editingId === intersection.id) resetForm();
      await loadData(search);
    } catch (err) {
      setError(err.message || "Unable to deactivate intersection.");
    } finally {
      setUpdatingId(null);
    }
  };

  // CAMERA HANDLERS
  const resetCameraForm = () => {
    setCameraForm(EMPTY_CAMERA_FORM);
    setEditingCameraId(null);
  };

  const handleCameraEdit = (camera) => {
    setEditingCameraId(camera.id);
    setCameraForm({
      name: camera.name || "",
      camera_code: camera.camera_code || "",
      intersection_id: String(camera.intersection_id || ""),
      owner_name: camera.owner_name || "",
      owner_contact: camera.owner_contact || "",
      coverage_description: camera.coverage_description || "",
      direction: camera.direction || "",
    });
    setCameraError("");
    setCameraSuccess("");

    document.getElementById("sightline-camera-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCameraSubmit = async (event) => {
    event.preventDefault();
    setCameraError("");
    setCameraSuccess("");

    if (!isAdmin) {
      setCameraError("Only administrators can manage camera records.");
      return;
    }

    if (!cameraForm.intersection_id) {
      setCameraError("Please select an active intersection.");
      return;
    }

    const selectedIntersection = intersections.find(
      (item) => item.id === Number(cameraForm.intersection_id)
    );

    if (!selectedIntersection) {
      setCameraError("The selected intersection is not available.");
      return;
    }

    const confirmed = window.confirm(
      editingCameraId
        ? `Save changes to camera "${cameraForm.name}"?`
        : `Register camera "${cameraForm.name}" at ${selectedIntersection.name}?`
    );
    if (!confirmed) return;

    setCameraSaving(true);

    const payload = {
      name: cameraForm.name.trim(),
      owner_name: cameraForm.owner_name.trim(),
      owner_contact: cameraForm.owner_contact.trim() || null,
      coverage_description: cameraForm.coverage_description.trim() || null,
      direction: cameraForm.direction.trim() || null,
    };

    try {
      if (editingCameraId) {
        await updateCamera(editingCameraId, payload);
        setCameraSuccess("Camera information updated successfully.");
      } else {
        await createCamera({
          ...payload,
          camera_code: cameraForm.camera_code.trim(),
          intersection_id: Number(cameraForm.intersection_id),
        });
        setCameraSuccess(
          "Camera record registered. Permission is pending and connection status is unverified."
        );
      }

      resetCameraForm();
      await loadCameras();
    } catch (err) {
      setCameraError(err.message || "Unable to save camera record.");
    } finally {
      setCameraSaving(false);
    }
  };

  const handleCameraStatusChange = async (camera, field, value) => {
    if (!isAdmin) return;

    const labels = {
      permission_status: "permission status",
      connection_status: "connection status",
      connection_type: "connection type",
    };

    const confirmed = window.confirm(
      `Change ${labels[field]} for "${camera.name}" to "${value}"?`
    );
    if (!confirmed) return;

    setCameraUpdatingId(camera.id);
    setCameraError("");
    setCameraSuccess("");

    try {
      await updateCamera(camera.id, { [field]: value });
      setCameraSuccess(`${camera.name}: ${labels[field]} updated.`);
      await loadCameras();
    } catch (err) {
      setCameraError(err.message || "Unable to update camera status.");
    } finally {
      setCameraUpdatingId(null);
    }
  };

  const handleCameraDeactivate = async (camera) => {
    const confirmed = window.confirm(
      `Deactivate camera "${camera.name}"? Its database record will be retained.`
    );
    if (!confirmed) return;

    setCameraUpdatingId(camera.id);
    setCameraError("");
    setCameraSuccess("");

    try {
      await deactivateCamera(camera.id);
      setCameraSuccess(`${camera.name} was deactivated successfully.`);
      if (editingCameraId === camera.id) resetCameraForm();
      await loadCameras();
    } catch (err) {
      setCameraError(err.message || "Unable to deactivate camera.");
    } finally {
      setCameraUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 px-4 py-6 pb-10 sm:px-6 lg:px-8">
      {/* DASHBOARD HEADER */}
      <section className="rounded-2xl bg-[#10213D] p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-cyan-300">
              <ShieldCheck size={19} />
              <span className="text-sm font-semibold">
                ROADGUARD AI · SIGHTLINE
              </span>
            </div>
            <h1 className="text-2xl font-bold md:text-3xl">
              Sightline Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Central overview of registered road intersections, camera
              ownership records and authorisation status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4">
              <Camera className="text-cyan-300" size={28} />
              <div>
                <p className="text-sm font-semibold">Sightline Registry</p>
                <p className="text-xs text-slate-300">
                  {isAdmin ? "Administrator access" : "Read-only access"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={refreshDashboard}
              disabled={loading || cameraLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/15 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading || cameraLoading ? "animate-spin" : ""}
              />
              Refresh overview
            </button>
          </div>
        </div>
      </section>

      {/* INTERSECTION ALERTS */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <XCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* DASHBOARD METRICS */}
      <section>
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-[#10213D]">
              Registry overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Counts reflect the active records currently returned by RoadGuard.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            {loading || cameraLoading ? "Updating records…" : "Latest loaded records"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Active intersections"
            value={intersections.length}
            description="Registered active locations"
            icon={MapPin}
            accent="blue"
          />
          <StatCard
            label="Camera records"
            value={cameraStats.total}
            description="Active camera registry entries"
            icon={Camera}
            accent="cyan"
          />
          <StatCard
            label="Approved permissions"
            value={cameraStats.approved}
            description="Permission approved; feed not verified"
            icon={ShieldCheck}
            accent="green"
          />
          <StatCard
            label="Pending permissions"
            value={cameraStats.pending}
            description="Awaiting authorisation review"
            icon={Clock3}
            accent="amber"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Rejected permissions"
            value={cameraStats.rejected}
            description="Camera access not approved"
            icon={AlertTriangle}
            accent="red"
          />
          <StatCard
            label="Unknown connections"
            value={cameraStats.unknown}
            description="No verified connection state"
            icon={Activity}
            accent="slate"
          />
          <StatCard
            label="Offline records"
            value={cameraStats.offline}
            description="Recorded administrative status"
            icon={WifiOff}
            accent="red"
          />
        </div>

        {cameraStats.online > 0 && (
          <p className="mt-3 text-xs text-amber-700">
            {cameraStats.online} record(s) are marked online in the returned
            metadata. This dashboard does not independently verify a live feed.
          </p>
        )}
      </section>

      {/* INTERSECTION MAP */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-[#10213D]">
            Intersection map
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            View active registered intersections or select a location when
            registering or editing an intersection.
          </p>
        </div>

        <div className="h-[380px] overflow-hidden rounded-2xl border border-slate-200">
          <MapContainer
            center={
              position
                ? [position.latitude, position.longitude]
                : INDIA_CENTER
            }
            zoom={position ? 15 : 5}
            scrollWheelZoom
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onSelect={handleMapSelect} />
            <MapFocus position={position} />

            {intersections.map((intersection) => (
              <CircleMarker
                key={intersection.id}
                center={[intersection.latitude, intersection.longitude]}
                radius={8}
                pathOptions={{
                  color: "#ffffff",
                  weight: 2,
                  fillColor: "#2563eb",
                  fillOpacity: 0.95,
                }}
              >
                <Popup>
                  <div className="min-w-[180px] space-y-1">
                    <strong>{intersection.name}</strong>
                    <p className="text-sm">
                      {intersection.road_name || "Road not specified"}
                    </p>
                    <p className="text-xs">
                      {intersection.location_text ||
                        "Location description unavailable"}
                    </p>
                    <p className="text-xs">Intersection #{intersection.id}</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {position && (
              <CircleMarker
                center={[position.latitude, position.longitude]}
                radius={11}
                pathOptions={{
                  color: "#ffffff",
                  weight: 3,
                  fillColor: "#0891b2",
                  fillOpacity: 1,
                }}
              >
                <Popup>Selected intersection location</Popup>
              </CircleMarker>
            )}
          </MapContainer>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Registered intersection
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-cyan-600" />
            Selected location
          </span>
        </div>
      </section>

      {/* INTERSECTION REGISTRATION */}
      {isAdmin && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#10213D]">
                {editingId ? "Edit intersection" : "Register intersection"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add accurate details and select the intersection on the map.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="intersection-name" className="mb-2 block text-sm font-semibold text-slate-700">
                  Intersection name *
                </label>
                <input
                  id="intersection-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, name: event.target.value }))
                  }
                  maxLength={150}
                  minLength={2}
                  required
                  placeholder="e.g. University Circle Junction"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label htmlFor="intersection-road" className="mb-2 block text-sm font-semibold text-slate-700">
                  Road name
                </label>
                <input
                  id="intersection-road"
                  value={form.road_name}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, road_name: event.target.value }))
                  }
                  maxLength={200}
                  placeholder="Road or highway name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="intersection-location" className="mb-2 block text-sm font-semibold text-slate-700">
                Area or landmark
              </label>
              <input
                id="intersection-location"
                value={form.location_text}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, location_text: event.target.value }))
                }
                maxLength={500}
                placeholder="Area, city or nearby landmark"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="intersection-description" className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="intersection-description"
                rows={3}
                maxLength={2000}
                value={form.description}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, description: event.target.value }))
                }
                placeholder="Additional intersection information"
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-[#10213D]">Intersection coordinates *</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Detect GPS or click the map to choose the location.
                </p>
              </div>
              <button
                type="button"
                onClick={detectLocation}
                disabled={gpsLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10213D] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {gpsLoading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Crosshair size={17} />
                )}
                {gpsLoading ? "Detecting..." : "Use my GPS location"}
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              {position ? (
                <>
                  <p className="text-sm font-semibold text-slate-800">Selected coordinates</p>
                  <p className="mt-1 break-all text-xs text-slate-600">
                    Latitude: {position.latitude.toFixed(6)}
                  </p>
                  <p className="break-all text-xs text-slate-600">
                    Longitude: {position.longitude.toFixed(6)}
                  </p>
                  {position.accuracy != null && (
                    <p className="mt-1 text-xs text-slate-500">
                      GPS accuracy: approximately {Math.round(position.accuracy)} metres
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  No location selected. Click a point on the map or use GPS.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-3.5 font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <CheckCircle2 size={19} />
              )}
              {saving
                ? "Saving..."
                : editingId
                  ? "Save intersection changes"
                  : "Register intersection"}
            </button>
          </form>
        </section>
      )}

      {/* CCTV CAMERA REGISTRY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="text-blue-600" size={22} />
              <h2 className="text-xl font-bold text-[#10213D]">CCTV camera registry</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Maintain camera ownership, coverage and authorisation records.
            </p>
          </div>
          <button
            type="button"
            onClick={loadCameras}
            disabled={cameraLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={cameraLoading ? "animate-spin" : ""} />
            Refresh cameras
          </button>
        </div>

        {cameraError && (
          <div role="alert" className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}
        {cameraSuccess && (
          <div role="status" className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{cameraSuccess}</span>
          </div>
        )}

        {isAdmin && (
          <div id="sightline-camera-form" className="mb-7 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-[#10213D]">
                  {editingCameraId ? "Edit camera record" : "Register camera"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter details supplied by the camera owner or authorised organisation.
                </p>
              </div>
              {editingCameraId && (
                <button
                  type="button"
                  onClick={resetCameraForm}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
                >
                  Cancel editing
                </button>
              )}
            </div>

            {intersections.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Register an active intersection before adding a camera.
              </div>
            ) : (
              <form onSubmit={handleCameraSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="camera-name" className="mb-2 block text-sm font-semibold text-slate-700">
                      Camera name *
                    </label>
                    <input
                      id="camera-name"
                      value={cameraForm.name}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, name: event.target.value }))
                      }
                      minLength={2}
                      maxLength={150}
                      required
                      placeholder="e.g. Junction North Camera"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="camera-code" className="mb-2 block text-sm font-semibold text-slate-700">
                      Unique camera code *
                    </label>
                    <input
                      id="camera-code"
                      value={cameraForm.camera_code}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, camera_code: event.target.value }))
                      }
                      minLength={2}
                      maxLength={100}
                      required
                      disabled={Boolean(editingCameraId)}
                      placeholder="e.g. RG-PUNE-001"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                    {editingCameraId && (
                      <p className="mt-1 text-xs text-slate-500">Camera code cannot be changed here.</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="camera-intersection" className="mb-2 block text-sm font-semibold text-slate-700">
                      Registered intersection *
                    </label>
                    <select
                      id="camera-intersection"
                      value={cameraForm.intersection_id}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, intersection_id: event.target.value }))
                      }
                      required
                      disabled={Boolean(editingCameraId)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      <option value="">Select intersection</option>
                      {intersections.map((intersection) => (
                        <option key={intersection.id} value={intersection.id}>
                          {intersection.name} (#{intersection.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="camera-owner" className="mb-2 block text-sm font-semibold text-slate-700">
                      Camera owner / organisation *
                    </label>
                    <input
                      id="camera-owner"
                      value={cameraForm.owner_name}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, owner_name: event.target.value }))
                      }
                      minLength={2}
                      maxLength={150}
                      required
                      placeholder="Owner or authorised organisation"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="camera-contact" className="mb-2 block text-sm font-semibold text-slate-700">
                      Owner contact
                    </label>
                    <input
                      id="camera-contact"
                      value={cameraForm.owner_contact}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, owner_contact: event.target.value }))
                      }
                      maxLength={100}
                      placeholder="Official contact details"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="camera-direction" className="mb-2 block text-sm font-semibold text-slate-700">
                      Camera direction
                    </label>
                    <input
                      id="camera-direction"
                      value={cameraForm.direction}
                      onChange={(event) =>
                        setCameraForm((previous) => ({ ...previous, direction: event.target.value }))
                      }
                      maxLength={100}
                      placeholder="e.g. North-facing"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="camera-coverage" className="mb-2 block text-sm font-semibold text-slate-700">
                    Coverage description
                  </label>
                  <textarea
                    id="camera-coverage"
                    rows={3}
                    value={cameraForm.coverage_description}
                    onChange={(event) =>
                      setCameraForm((previous) => ({ ...previous, coverage_description: event.target.value }))
                    }
                    placeholder="Describe the road area or lanes covered by this camera."
                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                    <p>
                      New camera records are automatically saved with permission pending
                      and connection status unknown. Registration does not connect to
                      CCTV equipment or retrieve footage.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cameraSaving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {cameraSaving ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Camera size={18} />
                  )}
                  {cameraSaving
                    ? "Saving camera..."
                    : editingCameraId
                      ? "Save camera changes"
                      : "Register camera"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* CAMERA LIST */}
        <div>
          <div className="mb-4">
            <h3 className="font-semibold text-[#10213D]">Registered cameras</h3>
            <p className="mt-1 text-sm text-slate-500">
              Camera metadata and permission records.
            </p>
          </div>

          {cameraLoading ? (
            <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-500">
              <LoaderCircle size={21} className="animate-spin" />
              Loading camera records...
            </div>
          ) : cameras.length === 0 ? (
            <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
              <Video size={34} className="mx-auto mb-3 text-slate-400" />
              <p className="font-semibold text-slate-700">No active camera records</p>
              <p className="mt-1 text-sm text-slate-500">
                Camera records will appear here after registration.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cameras.map((camera) => {
                const intersection = intersections.find(
                  (item) => item.id === camera.intersection_id
                );

                return (
                  <article key={camera.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Camera size={19} className="text-blue-600" />
                          <h4 className="font-semibold text-[#10213D]">{camera.name}</h4>
                          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                            {camera.camera_code}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-600">
                          Intersection:{" "}
                          <span className="font-medium">
                            {intersection?.name || `Intersection #${camera.intersection_id}`}
                          </span>
                        </p>
                        <p className="mt-1 text-sm text-slate-600">Owner: {camera.owner_name}</p>
                        {camera.owner_contact && (
                          <p className="mt-1 text-xs text-slate-500">Contact: {camera.owner_contact}</p>
                        )}
                        {camera.direction && (
                          <p className="mt-1 text-xs text-slate-500">Direction: {camera.direction}</p>
                        )}
                        {camera.coverage_description && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                            Coverage: {camera.coverage_description}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-slate-400">
                          Camera #{camera.id} · Registered {formatDate(camera.created_at)}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Permission:</span>
                            <StatusBadge value={camera.permission_status} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Connection:</span>
                            <StatusBadge value={camera.connection_status} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Type:</span>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">
                              {camera.connection_type || "unknown"}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-amber-700">
                          Registry information only. Connection status is administrative
                          metadata, not a verified live feed.
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleCameraEdit(camera)}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Edit3 size={15} />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={cameraUpdatingId === camera.id}
                            onClick={() => handleCameraDeactivate(camera)}
                            className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            {cameraUpdatingId === camera.id ? (
                              <LoaderCircle size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            Deactivate
                          </button>
                        </div>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 md:grid-cols-3">
                        <div>
                          <label htmlFor={`permission-${camera.id}`} className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Permission status
                          </label>
                          <select
                            id={`permission-${camera.id}`}
                            value={camera.permission_status || "pending"}
                            disabled={cameraUpdatingId === camera.id}
                            onChange={(event) =>
                              handleCameraStatusChange(camera, "permission_status", event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor={`connection-${camera.id}`} className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Recorded connection status
                          </label>
                          <select
                            id={`connection-${camera.id}`}
                            value={camera.connection_status || "unknown"}
                            disabled={cameraUpdatingId === camera.id}
                            onChange={(event) =>
                              handleCameraStatusChange(camera, "connection_status", event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            <option value="unknown">Unknown</option>
                            <option value="offline">Offline</option>
                          </select>
                          <p className="mt-1 text-xs text-slate-400">
                            Online is reserved for future verified integration.
                          </p>
                        </div>

                        <div>
                          <label htmlFor={`type-${camera.id}`} className="mb-1.5 block text-xs font-semibold text-slate-600">
                            Source category
                          </label>
                          <select
                            id={`type-${camera.id}`}
                            value={camera.connection_type || "uploaded"}
                            disabled={cameraUpdatingId === camera.id}
                            onChange={(event) =>
                              handleCameraStatusChange(camera, "connection_type", event.target.value)
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            <option value="uploaded">Uploaded recording</option>
                            <option value="archived">Archived footage</option>
                            <option value="live">Live integration category</option>
                          </select>
                          <p className="mt-1 text-xs text-slate-400">
                            Selecting a category does not connect a feed.
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* INTERSECTION DIRECTORY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#10213D]">Registered intersections</h2>
            <p className="mt-1 text-sm text-slate-500">
              Search and view active registered locations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadData(search)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <form onSubmit={handleSearch} className="mb-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search intersection, road or area..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#10213D] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <LoaderCircle size={21} className="animate-spin" />
            Loading intersections...
          </div>
        ) : intersections.length === 0 ? (
          <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
            <MapPin size={34} className="mx-auto mb-3 text-slate-400" />
            <p className="font-semibold text-slate-700">No active intersections found</p>
            <p className="mt-1 text-sm text-slate-500">
              {search ? "Try another search term." : "Registered intersections will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {intersections.map((intersection) => (
              <article
                key={intersection.id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#10213D]">{intersection.name}</h3>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {intersection.road_name || "Road not specified"}
                    </p>
                    {intersection.location_text && (
                      <p className="mt-1 text-xs text-slate-500">{intersection.location_text}</p>
                    )}
                    {intersection.description && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-5 text-slate-600">
                        {intersection.description}
                      </p>
                    )}
                    <p className="mt-2 break-all text-xs text-slate-400">
                      {Number(intersection.latitude).toFixed(6)},{" "}
                      {Number(intersection.longitude).toFixed(6)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      ID #{intersection.id} · Registered {formatDate(intersection.created_at)}
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(intersection)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        <Edit3 size={15} />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === intersection.id}
                        onClick={() => handleDeactivate(intersection)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        {updatingId === intersection.id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                        Deactivate
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ACCESS NOTICE */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
        <ShieldCheck size={19} className="mt-0.5 shrink-0" />
        <p>
          {isAdmin
            ? "Administrator access is active. The backend independently verifies permissions for every registration, edit and deactivation."
            : "You have read-only access to active intersections and camera records. Administrator permission is required to register, edit or deactivate them."}
        </p>
      </div>
    </div>
  );
}
