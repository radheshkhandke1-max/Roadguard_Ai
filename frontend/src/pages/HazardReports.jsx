
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock3,
  Crosshair,
  FileText,
  LoaderCircle,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Upload,
  XCircle,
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
  createHazardReport,
  getCurrentUser,
  getHazardReports,
  getMyHazardReports,
  getToken,
  updateHazardReportStatus,
} from "../services/api";

const HAZARD_CATEGORIES = [
  "Potholes and Damaged Roads",
  "Waterlogging",
  "Broken Streetlights",
  "Construction",
  "Fallen Trees",
  "Signal Problems",
  "Road Blockages",
  "Accident Locations",
  "Other",
];

const INDIA_CENTER = [20.5937, 78.9629];

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Verified: "bg-blue-50 text-blue-700 border-blue-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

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

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        STATUS_STYLES[status] || STATUS_STYLES.Pending
      }`}
    >
      {status}
    </span>
  );
}

// Authenticated photo loader.
// Photos are retrieved through the protected FastAPI endpoint,
// rather than through the public /uploads static directory.
function PhotoImage({
  reportId,
  alt,
  className = "",
  link = false,
  linkClassName = "",
  children,
}) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    const loadPhoto = async () => {
      setLoading(true);
      setFailed(false);
      setPhotoUrl("");

      try {
        const token = getToken();

        if (!token) {
          throw new Error("Authentication required");
        }

        const response = await fetch(
          `${API_BASE_URL}/hazard-reports/${reportId}/photo`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load photo");
        }

        const blob = await response.blob();

        if (!blob.type.startsWith("image/")) {
          throw new Error("Invalid photo response");
        }

        objectUrl = URL.createObjectURL(blob);

        if (active) {
          setPhotoUrl(objectUrl);
          setLoading(false);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        if (active) {
          setFailed(true);
          setLoading(false);
        }
      }
    };

    loadPhoto();

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [reportId]);

  if (loading) {
    return (
      <div className="flex h-28 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
        <LoaderCircle size={19} className="mr-2 animate-spin" />
        Loading photo...
      </div>
    );
  }

  if (failed || !photoUrl) {
    return (
      <div className="flex h-28 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
        <Camera size={20} className="mr-2" />
        Photo unavailable
      </div>
    );
  }

  const image = (
    <img
      src={photoUrl}
      alt={alt}
      loading="lazy"
      className={className}
    />
  );

  if (link) {
    return (
      <a
        href={photoUrl}
        target="_blank"
        rel="noreferrer"
        className={linkClassName}
      >
        {image}
        {children}
      </a>
    );
  }

  return image;
}

export default function HazardReports() {
  const [form, setForm] = useState({
    category: HAZARD_CATEGORIES[0],
    description: "",
    location_text: "",
  });

  const [position, setPosition] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [reports, setReports] = useState([]);
  const [myReports, setMyReports] = useState([]);

  const [currentUser, setCurrentUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [allReports, personalReports, user] =
        await Promise.all([
          getHazardReports(),
          getMyHazardReports(),
          getCurrentUser(),
        ]);

      setReports(Array.isArray(allReports) ? allReports : []);
      setMyReports(Array.isArray(personalReports) ? personalReports : []);
      setCurrentUser(user);
    } catch (err) {
      setError(err.message || "Unable to load hazard reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Local preview for the selected upload.
  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(photo);
    setPhotoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [photo]);

  // Only real verified/resolved community reports are used.
  const categoryExampleReports = reports
    .filter(
      (report) =>
        report.category === form.category &&
        report.photo_path &&
        ["Verified", "Resolved"].includes(report.status)
    )
    .slice(0, 4);

  const detectLocation = () => {
    setError("");
    setSuccess("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const nextPosition = {
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
          accuracy: result.coords.accuracy,
        };

        setPosition(nextPosition);
        setGpsLoading(false);
        setSuccess("Your GPS location has been selected.");
      },
      (gpsError) => {
        setGpsLoading(false);

        const messages = {
          1: "Location permission was denied. Allow location access in your browser.",
          2: "Your current location could not be determined.",
          3: "Location request timed out. Please try again.",
        };

        setError(
          messages[gpsError.code] ||
            "Unable to detect your location."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleMapSelect = (selectedPosition) => {
    setPosition(selectedPosition);
    setSuccess("Map location selected successfully.");
    setError("");
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setPhoto(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      event.target.value = "";
      setPhoto(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo size must not exceed 5 MB.");
      event.target.value = "";
      setPhoto(null);
      return;
    }

    setPhoto(file);
  };

  const removePhoto = () => {
    setPhoto(null);

    const input = document.getElementById("hazard-photo");

    if (input) {
      input.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!position) {
      setError(
        "Please detect your GPS location or select a point on the map."
      );
      return;
    }

    if (form.description.trim().length < 5) {
      setError("Please enter at least 5 characters in the description.");
      return;
    }

    const confirmed = window.confirm(
      "Submit this road hazard report with the selected location?"
    );

    if (!confirmed) return;

    setSubmitting(true);

    try {
      const reportData = new FormData();

      reportData.append("category", form.category);
      reportData.append("description", form.description.trim());
      reportData.append("latitude", String(position.latitude));
      reportData.append("longitude", String(position.longitude));

      if (form.location_text.trim()) {
        reportData.append(
          "location_text",
          form.location_text.trim()
        );
      }

      if (photo) {
        reportData.append("photo", photo);
      }

      await createHazardReport(reportData);

      setForm({
        category: HAZARD_CATEGORIES[0],
        description: "",
        location_text: "",
      });

      setPhoto(null);
      setSuccess("Your hazard report was submitted successfully.");

      const photoInput = document.getElementById("hazard-photo");

      if (photoInput) {
        photoInput.value = "";
      }

      await loadReports();
    } catch (err) {
      setError(err.message || "Unable to submit your report.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (reportId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to change report #${reportId} to ${status}?`
    );

    if (!confirmed) return;

    setUpdatingId(reportId);
    setError("");
    setSuccess("");

    try {
      await updateHazardReportStatus(reportId, status);

      setSuccess(`Report #${reportId} updated to ${status}.`);
      await loadReports();
    } catch (err) {
      setError(err.message || "Unable to update report status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const isAdmin = Boolean(currentUser?.is_admin);

  return (
    <div className="space-y-6 pb-8">
      {/* PAGE HEADER */}
      <section className="rounded-2xl bg-[#10213D] p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-cyan-300">
              <ShieldCheck size={19} />

              <span className="text-sm font-semibold">
                ROADGUARD COMMUNITY SAFETY
              </span>
            </div>

            <h1 className="text-2xl font-bold md:text-3xl">
              Road Hazard Reporting
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Report dangerous road conditions, select their exact
              location and help make roads safer for everyone.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4">
            <AlertCircle className="text-cyan-300" size={28} />

            <div>
              <p className="text-sm font-semibold">
                Community reports
              </p>

              <p className="text-xs text-slate-300">
                Every report helps improve awareness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ALERTS */}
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

      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Visible reports</p>
            <MapPin className="text-blue-600" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#10213D]">
            {reports.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">My reports</p>
            <FileText className="text-cyan-600" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#10213D]">
            {myReports.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending reports</p>
            <Clock3 className="text-amber-600" size={21} />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#10213D]">
            {reports.filter((report) => report.status === "Pending").length}
          </p>
        </div>
      </section>

      {/* REPORT FORM */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#10213D]">
            Submit a Road Hazard
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Provide accurate details and mark the hazard location.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="hazard-category"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Hazard category *
              </label>

              <select
                id="hazard-category"
                value={form.category}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    category: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                {HAZARD_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hazard-location-text"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Location description
              </label>

              <input
                id="hazard-location-text"
                type="text"
                maxLength={500}
                value={form.location_text}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    location_text: event.target.value,
                  }))
                }
                placeholder="Street, area or nearby landmark"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hazard-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Hazard description *
            </label>

            <textarea
              id="hazard-description"
              rows={4}
              minLength={5}
              maxLength={2000}
              required
              value={form.description}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
              placeholder="Describe the road hazard, its severity and any useful nearby landmarks..."
              className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {form.description.length}/2000 characters
            </p>
          </div>

          {/* LOCATION SELECTION */}
          <div>
            <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-[#10213D]">
                  Hazard location *
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Use GPS or click directly on the map to select a location.
                </p>
              </div>

              <button
                type="button"
                onClick={detectLocation}
                disabled={gpsLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10213D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {gpsLoading ? (
                  <LoaderCircle className="animate-spin" size={17} />
                ) : (
                  <Crosshair size={17} />
                )}

                {gpsLoading ? "Detecting..." : "Use my GPS location"}
              </button>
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

                {position && (
                  <CircleMarker
                    center={[position.latitude, position.longitude]}
                    radius={10}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 3,
                      fillColor: "#0891b2",
                      fillOpacity: 1,
                    }}
                  >
                    <Popup>Selected hazard location</Popup>
                  </CircleMarker>
                )}

                {reports.map((report) => (
                  <CircleMarker
                    key={report.id}
                    center={[report.latitude, report.longitude]}
                    radius={7}
                    pathOptions={{
                      color: "#ffffff",
                      weight: 2,
                      fillColor:
                        report.status === "Resolved"
                          ? "#059669"
                          : report.status === "Verified"
                            ? "#2563eb"
                            : "#d97706",
                      fillOpacity: 0.9,
                    }}
                  >
                    <Popup>
                      <div className="min-w-[170px] space-y-1">
                        <strong>{report.category}</strong>

                        {report.photo_path && (
                          <PhotoImage
                            reportId={report.id}
                            alt={`Photo for hazard report ${report.id}`}
                            className="mt-2 h-28 w-full rounded-lg object-cover"
                          />
                        )}

                        <p className="text-sm">
                          {report.description}
                        </p>

                        <p className="text-xs">
                          Status: {report.status}
                        </p>

                        <p className="text-xs">
                          Report #{report.id}
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>

            <div className="mt-3 rounded-xl bg-slate-50 p-4">
              {position ? (
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 text-cyan-700"
                    size={19}
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      Selected coordinates
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-600">
                      Latitude: {position.latitude.toFixed(6)}
                    </p>

                    <p className="break-all text-xs text-slate-600">
                      Longitude: {position.longitude.toFixed(6)}
                    </p>

                    {position.accuracy && (
                      <p className="mt-1 text-xs text-slate-500">
                        GPS accuracy: approximately{" "}
                        {Math.round(position.accuracy)} metres
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No location selected. Use GPS or click a point on the map.
                </p>
              )}
            </div>
          </div>

          {/* CATEGORY PHOTO EXAMPLES + PHOTO UPLOAD */}
          <div className="space-y-4">
            <div>
              <div className="mb-2">
                <h3 className="text-sm font-semibold text-slate-700">
                  Photo examples for {form.category}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  These are real photos from verified or resolved community
                  reports in this category, not stock images.
                </p>
              </div>

              {categoryExampleReports.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {categoryExampleReports.map((report) => (
                    <PhotoImage
                      key={report.id}
                      reportId={report.id}
                      alt={`${report.category} community example`}
                      link
                      linkClassName="group overflow-hidden rounded-xl border border-slate-200 bg-white"
                      className="h-28 w-full object-cover transition group-hover:scale-105"
                    >
                      <span className="block px-2 py-2 text-xs font-medium text-slate-600">
                        Report #{report.id} · {report.status}
                      </span>
                    </PhotoImage>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <Camera
                    className="shrink-0 text-slate-400"
                    size={24}
                  />

                  <p className="text-xs leading-5 text-slate-500">
                    No verified community photo examples are available for
                    this category yet. Photos will appear here as reports
                    are verified.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="hazard-photo"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Supporting photo (optional)
              </label>

              <label
                htmlFor="hazard-photo"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center transition hover:border-blue-400 hover:bg-blue-50/40"
              >
                <Camera
                  className="mb-2 text-blue-600"
                  size={27}
                />

                <span className="text-sm font-semibold text-slate-700">
                  Choose a hazard photo
                </span>

                <span className="mt-1 text-xs text-slate-500">
                  JPEG, PNG or WebP · Maximum 5 MB
                </span>

                <input
                  id="hazard-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              {photo && photoPreview && (
                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <img
                    src={photoPreview}
                    alt="Preview of selected hazard photo"
                    className="max-h-64 w-full bg-slate-50 object-contain"
                  />

                  <div className="flex items-center justify-between gap-3 p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Upload
                        size={17}
                        className="shrink-0 text-blue-600"
                      />

                      <span className="truncate text-sm text-slate-700">
                        {photo.name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={removePhoto}
                      className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove selected photo"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <LoaderCircle className="animate-spin" size={19} />
            ) : (
              <AlertCircle size={19} />
            )}

            {submitting ? "Submitting report..." : "Submit Hazard Report"}
          </button>
        </form>
      </section>

      {/* MAP REPORT LEGEND */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="text-sm font-semibold text-slate-700">
            Map legend
          </span>

          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-3 w-3 rounded-full bg-amber-600" />
            Pending
          </span>

          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Verified
          </span>

          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-3 w-3 rounded-full bg-emerald-600" />
            Resolved
          </span>

          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-3 w-3 rounded-full bg-cyan-600" />
            Selected location
          </span>
        </div>
      </section>

      {/* REPORT HISTORY */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#10213D]">
              My Hazard Reports
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Track the reports submitted through your account.
            </p>
          </div>

          <button
            type="button"
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <LoaderCircle className="animate-spin" size={21} />
            Loading hazard reports...
          </div>
        ) : myReports.length === 0 ? (
          <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
            <FileText
              className="mx-auto mb-3 text-slate-400"
              size={34}
            />

            <p className="font-semibold text-slate-700">
              No hazard reports yet
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your submitted reports will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {myReports.map((report) => (
              <article
                key={report.id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#10213D]">
                        {report.category}
                      </h3>

                      <StatusBadge status={report.status} />
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {report.description}
                    </p>

                    {report.location_text && (
                      <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0"
                        />

                        {report.location_text}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      Report #{report.id} · {formatDate(report.created_at)}
                    </p>
                  </div>

                  {report.photo_path && (
                    <PhotoImage
                      reportId={report.id}
                      alt={`Uploaded evidence for ${report.category}`}
                      link
                      linkClassName="block w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 sm:w-40"
                      className="h-32 w-full object-cover"
                    >
                      <span className="block px-2 py-1.5 text-center text-xs font-semibold text-blue-700">
                        View full photo
                      </span>
                    </PhotoImage>
                  )}
                </div>

                {isAdmin && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {report.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          disabled={updatingId === report.id}
                          onClick={() =>
                            handleStatusUpdate(report.id, "Verified")
                          }
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          Verify
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === report.id}
                          onClick={() =>
                            handleStatusUpdate(report.id, "Rejected")
                          }
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {report.status === "Verified" && (
                      <>
                        <button
                          type="button"
                          disabled={updatingId === report.id}
                          onClick={() =>
                            handleStatusUpdate(report.id, "Resolved")
                          }
                          className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          Mark resolved
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === report.id}
                          onClick={() =>
                            handleStatusUpdate(report.id, "Rejected")
                          }
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {updatingId === report.id && (
                      <LoaderCircle
                        size={17}
                        className="animate-spin text-slate-500"
                      />
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ADMIN NOTE */}
      {isAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0"
          />

          <p>
            Administrator mode is active. You can verify, reject or
            resolve reports according to the permitted status transitions.
            The backend independently checks administrator permissions.
          </p>
        </div>
      )}
    </div>
  );
}
