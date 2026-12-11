
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  AlertTriangle,
  MapPin,
  LocateFixed,
  LoaderCircle,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Activity,
  CalendarDays,
  Info,
} from "lucide-react";
import { createAccident } from "../services/api";

const initialForm = {
  accident_type: "",
  severity: "medium",
  location: "",
  latitude: "",
  longitude: "",
  accident_date: "",
  deaths: "0",
  injuries: "0",
  description: "",
  data_source: "",
};

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
        <Icon size={21} />
      </div>
      <div>
        <h2 className="font-bold text-[#102b50]">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function AddAccident() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState("");
  const [gpsError, setGpsError] = useState("");
  const [gpsAccuracy, setGpsAccuracy] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "latitude" || name === "longitude") {
      setGpsAccuracy(null);
    }

    if (error) setError("");
  }

  function captureCurrentLocation() {
    setGpsError("");
    setError("");

    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by this browser.");
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        setForm((previous) => ({
          ...previous,
          latitude: latitude.toFixed(7),
          longitude: longitude.toFixed(7),
        }));

        setGpsAccuracy(accuracy);
        setGpsLoading(false);
      },
      (geoError) => {
        let message = "Unable to retrieve your location.";

        if (geoError.code === 1) {
          message =
            "Location permission was denied. Allow location access in your browser settings and try again.";
        } else if (geoError.code === 2) {
          message =
            "Your current location is unavailable. Check your device GPS or network connection.";
        } else if (geoError.code === 3) {
          message = "Location request timed out. Please try again.";
        }

        setGpsError(message);
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const latitude =
      form.latitude.trim() === "" ? null : Number(form.latitude);

    const longitude =
      form.longitude.trim() === "" ? null : Number(form.longitude);

    if (
      (latitude !== null &&
        (!Number.isFinite(latitude) ||
          latitude < -90 ||
          latitude > 90)) ||
      (longitude !== null &&
        (!Number.isFinite(longitude) ||
          longitude < -180 ||
          longitude > 180))
    ) {
      setError("Please enter valid latitude and longitude values.");
      return;
    }

    if ((latitude === null) !== (longitude === null)) {
      setError("Enter both latitude and longitude, or leave both empty.");
      return;
    }

    if (
      form.deaths.trim() === "" ||
      form.injuries.trim() === "" ||
      !Number.isInteger(Number(form.deaths)) ||
      !Number.isInteger(Number(form.injuries)) ||
      Number(form.deaths) < 0 ||
      Number(form.injuries) < 0
    ) {
      setError(
        "Deaths and injuries must be valid non-negative whole numbers."
      );
      return;
    }

    if (!form.accident_type.trim()) {
      setError("Please enter the accident type.");
      return;
    }

    setLoading(true);

    try {
      await createAccident({
        accident_type: form.accident_type.trim(),
        severity: form.severity,
        location: form.location.trim() || null,
        latitude,
        longitude,
        accident_date: form.accident_date
          ? new Date(form.accident_date).toISOString()
          : null,
        deaths: Number(form.deaths),
        injuries: Number(form.injuries),
        description: form.description.trim() || null,
        data_source: form.data_source.trim() || null,
      });

      navigate("/reports", {
        replace: true,
        state: {
          message: "Accident record added successfully.",
        },
      });
    } catch (err) {
      setError(err.message || "Unable to save the accident record.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102b50] text-white">
              <ShieldCheck size={23} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-[#102b50]">
                RoadGuard <span className="text-cyan-600">AI</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
                Intelligent Road Safety
              </p>
            </div>
          </Link>

          <Link
            to="/reports"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#102b50] transition hover:border-cyan-300 hover:bg-cyan-50"
          >
            <ArrowLeft size={16} />
            Reports
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 md:px-8 md:py-10">
        {/* Page heading */}
        <section className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-800">
            <FileText size={14} />
            ACCIDENT MANAGEMENT
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#102b50] md:text-4xl">
            Add Accident Record
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Submit verified accident information to the RoadGuard AI database.
            Accurate information helps improve road safety analysis and
            accident monitoring.
          </p>
        </section>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Accident details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
            <SectionHeader
              icon={Activity}
              title="Accident Details"
              description="Provide the basic information about the reported incident."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Accident Type <span className="text-red-500">*</span>
                <input
                  name="accident_type"
                  required
                  value={form.accident_type}
                  onChange={handleChange}
                  placeholder="e.g. Vehicle collision"
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Accident Severity <span className="text-red-500">*</span>
                <select
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Accident Date & Time
                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="datetime-local"
                    name="accident_date"
                    value={form.accident_date}
                    onChange={handleChange}
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Location Name
                <div className="relative">
                  <MapPin
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="City, road or area"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Number of Deaths
                <input
                  type="number"
                  name="deaths"
                  min="0"
                  step="1"
                  value={form.deaths}
                  onChange={handleChange}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Number of Injuries
                <input
                  type="number"
                  name="injuries"
                  min="0"
                  step="1"
                  value={form.injuries}
                  onChange={handleChange}
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          {/* Location information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
            <SectionHeader
              icon={MapPin}
              title="Geographical Information"
              description="Add verified coordinates to make this record available for geographical analysis."
            />

            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex items-start gap-3">
                <Info size={19} className="mt-0.5 shrink-0 text-blue-700" />
                <p className="text-xs leading-5 text-blue-800">
                  Your device's current position is not necessarily the
                  accident location. Use GPS only if the device is at the
                  accident site. Otherwise, enter the verified accident
                  coordinates manually.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={captureCurrentLocation}
              disabled={gpsLoading}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#102b50] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#183e6b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {gpsLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LocateFixed size={18} />
              )}
              {gpsLoading ? "Detecting Location..." : "Use My Current Location"}
            </button>

            {gpsError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>{gpsError}</p>
              </div>
            )}

            {gpsAccuracy !== null && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold">
                    Device location captured successfully
                  </p>
                  <p className="mt-1 text-xs leading-5">
                    Reported GPS accuracy: approximately{" "}
                    {Math.round(gpsAccuracy)} metres.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Latitude
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  placeholder="e.g. 18.5204"
                  className={inputClass}
                />
                <span className="mt-1 block text-xs font-normal text-slate-400">
                  Valid range: -90 to 90
                </span>
              </label>

              <label className="text-sm font-semibold text-slate-700">
                Longitude
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  placeholder="e.g. 73.8567"
                  className={inputClass}
                />
                <span className="mt-1 block text-xs font-normal text-slate-400">
                  Valid range: -180 to 180
                </span>
              </label>
            </div>
          </section>

          {/* Additional information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
            <SectionHeader
              icon={FileText}
              title="Additional Information"
              description="Add the source and any supporting details for this record."
            />

            <label className="block text-sm font-semibold text-slate-700">
              Data Source
              <input
                name="data_source"
                value={form.data_source}
                onChange={handleChange}
                placeholder="e.g. Official accident report"
                className={inputClass}
              />
            </label>

            <label className="mt-5 block text-sm font-semibold text-slate-700">
              Accident Description
              <textarea
                name="description"
                rows="4"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter additional verified accident details..."
                className={`${inputClass} resize-y`}
              />
            </label>
          </section>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Form actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
            <Link
              to="/reports"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || gpsLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#102b50] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#183e6b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {loading ? "Saving Record..." : "Save Accident Record"}
            </button>
          </div>
        </form>

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          © 2026 RoadGuard AI · Intelligent Road Safety Platform
        </footer>
      </main>
    </div>
  );
}
