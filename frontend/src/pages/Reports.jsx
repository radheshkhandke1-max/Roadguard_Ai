
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Database,
  Search,
  Filter,
  ShieldCheck,
  Info,
  RefreshCw,
  MapPin,
  CalendarDays,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Eye,
  Users,
  Activity,
  ChevronDown,
  Clock,
  Download,
} from "lucide-react";

import {
  getAccidents,
  updateAccident,
  deleteAccident,
} from "../services/api";

const emptyForm = {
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
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function severityStyle(value) {
  switch (value?.toLowerCase()) {
    case "high":
      return "border-red-100 bg-red-50 text-red-700";
    case "medium":
      return "border-amber-100 bg-amber-50 text-amber-700";
    case "low":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#10213d]">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </article>
  );
}

function FormField({ label, children, className = "" }) {
  return (
    <label className={`block text-sm font-semibold text-slate-600 ${className}`}>
      {label}
      {children}
    </label>
  );
}

export default function Reports() {
  const locationState = useLocation();

  const [accidents, setAccidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    locationState.state?.message || ""
  );

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [editingId, setEditingId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  async function loadAccidents() {
    setLoading(true);
    setError("");

    try {
      const data = await getAccidents();

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.records)
          ? data.records
          : Array.isArray(data?.items)
            ? data.items
            : [];

      setAccidents(records);
    } catch (err) {
      setError(err.message || "Unable to load accident records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccidents();
  }, []);

  const highSeverityCount = accidents.filter(
    (item) => item.severity?.toLowerCase() === "high"
  ).length;

  const totalDeaths = accidents.reduce(
    (total, item) => total + Number(item.deaths || 0),
    0
  );

  const totalInjuries = accidents.reduce(
    (total, item) => total + Number(item.injuries || 0),
    0
  );

  const dataSourcesCount = new Set(
    accidents.map((item) => item.data_source).filter(Boolean)
  ).size;

  const filteredAccidents = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const results = accidents.filter((item) => {
      const searchableFields = [
        item.id,
        item.accident_type,
        item.location,
        item.description,
        item.data_source,
        item.severity,
      ];

      const matchesSearch =
        !searchText ||
        searchableFields.some((value) =>
          String(value ?? "").toLowerCase().includes(searchText)
        );

      const matchesSeverity =
        severity === "all" ||
        item.severity?.toLowerCase() === severity;

      return matchesSearch && matchesSeverity;
    });

    return [...results].sort((a, b) => {
      if (sortOrder === "newest") {
        return (
          new Date(b.accident_date || 0) -
          new Date(a.accident_date || 0)
        );
      }

      if (sortOrder === "oldest") {
        return (
          new Date(a.accident_date || 0) -
          new Date(b.accident_date || 0)
        );
      }

      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, [accidents, search, severity, sortOrder]);

  function startEditing(item) {
    setSelectedRecord(null);
    setEditingId(item.id);
    setFormError("");
    setMessage("");

    setForm({
      accident_type: item.accident_type || "",
      severity: item.severity || "medium",
      location: item.location || "",
      latitude: item.latitude ?? "",
      longitude: item.longitude ?? "",
      accident_date: toLocalDateTime(item.accident_date),
      deaths: String(item.deaths ?? 0),
      injuries: String(item.injuries ?? 0),
      description: item.description || "",
      data_source: item.data_source || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeEditor() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();
    setFormError("");
    setMessage("");

    if (!form.accident_type.trim() || !form.location.trim()) {
      setFormError("Accident type and location are required.");
      return;
    }

    const latitude =
      form.latitude === "" ? null : Number(form.latitude);

    const longitude =
      form.longitude === "" ? null : Number(form.longitude);

    const deaths = Number(form.deaths);
    const injuries = Number(form.injuries);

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
      setFormError("Please enter valid latitude and longitude values.");
      return;
    }

    if ((latitude === null) !== (longitude === null)) {
      setFormError("Enter both coordinates or leave both empty.");
      return;
    }

    if (
      !Number.isInteger(deaths) ||
      deaths < 0 ||
      !Number.isInteger(injuries) ||
      injuries < 0
    ) {
      setFormError("Deaths and injuries must be non-negative whole numbers.");
      return;
    }

    setSaving(true);

    try {
      await updateAccident(editingId, {
        accident_type: form.accident_type || null,
        severity: form.severity || null,
        location: form.location || null,
        latitude,
        longitude,
        accident_date: form.accident_date
          ? new Date(form.accident_date).toISOString()
          : null,
        deaths,
        injuries,
        description: form.description || null,
        data_source: form.data_source || null,
      });

      closeEditor();
      setMessage("Accident record updated successfully.");
      await loadAccidents();
    } catch (err) {
      setFormError(err.message || "Unable to update accident record.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Delete accident record #${item.id}?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(item.id);
    setError("");
    setMessage("");

    try {
      await deleteAccident(item.id);

      if (editingId === item.id) closeEditor();
      if (selectedRecord?.id === item.id) setSelectedRecord(null);

      setMessage(`Accident record #${item.id} deleted successfully.`);
      await loadAccidents();
    } catch (err) {
      setError(err.message || "Unable to delete accident record.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f8fc] text-[#172b4d]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3.5 md:px-9">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10213d] text-cyan-300">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-[#10213d]">
                RoadGuard <span className="text-cyan-600">AI</span>
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[1.7px] text-slate-400">
                Intelligent Road Safety
              </p>
            </div>
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-7 px-5 py-8 md:px-9 md:py-10">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-cyan-700">
              <FileText size={15} />
              Accident Documentation
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#10213d] md:text-4xl">
              Accident Reports
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
              Review and manage accident records stored in the RoadGuard AI
              database. Search, inspect and maintain accurate road safety
              information.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadAccidents}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#10213d] transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Records
            </button>

            <Link
              to="/add-accident"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10213d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1b3b63]"
            >
              <Plus size={17} />
              Add Accident Record
            </Link>
          </div>
        </section>

        {/* Notifications */}
        {message && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} />
              {message}
            </div>
            <button onClick={() => setMessage("")} aria-label="Dismiss">
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <X size={17} />
            </button>
          </div>
        )}

        {/* Edit form */}
        {editingId !== null && (
          <section className="rounded-2xl border border-cyan-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                  Record Management
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-[#10213d]">
                  Edit Accident Record #{editingId}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update the details of this accident record.
                </p>
              </div>

              <button
                onClick={closeEditor}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close editor"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <FormField label="Accident Type *">
                  <input
                    required
                    name="accident_type"
                    value={form.accident_type}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. Vehicle collision"
                  />
                </FormField>

                <FormField label="Severity">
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
                </FormField>

                <FormField label="Accident Date">
                  <input
                    type="datetime-local"
                    name="accident_date"
                    value={form.accident_date}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Location *">
                  <input
                    required
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Accident location"
                  />
                </FormField>

                <FormField label="Deaths">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="deaths"
                    value={form.deaths}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Injuries">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="injuries"
                    value={form.injuries}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Latitude">
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    value={form.latitude}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Optional"
                  />
                </FormField>

                <FormField label="Longitude">
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    value={form.longitude}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Optional"
                  />
                </FormField>

                <FormField label="Data Source">
                  <input
                    name="data_source"
                    value={form.data_source}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Source of record"
                  />
                </FormField>
              </div>

              <FormField label="Description">
                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Additional accident information..."
                />
              </FormField>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#10213d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b3b63] disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Records"
            value={loading ? "—" : accidents.length.toLocaleString("en-IN")}
            subtitle="Records in database"
            icon={Database}
            color="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="High Severity"
            value={loading ? "—" : highSeverityCount.toLocaleString("en-IN")}
            subtitle="Records marked high risk"
            icon={AlertTriangle}
            color="bg-red-50 text-red-700"
          />

          <StatCard
            title="Total Deaths"
            value={loading ? "—" : totalDeaths.toLocaleString("en-IN")}
            subtitle="Deaths in listed records"
            icon={Activity}
            color="bg-amber-50 text-amber-700"
          />

          <StatCard
            title="Total Injuries"
            value={loading ? "—" : totalInjuries.toLocaleString("en-IN")}
            subtitle="Injuries in listed records"
            icon={Users}
            color="bg-cyan-50 text-cyan-700"
          />
        </section>

        {/* Record library */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 md:p-6">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <FileText size={20} className="text-cyan-700" />
                  <h2 className="text-lg font-extrabold text-[#10213d]">
                    Accident Record Library
                  </h2>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  Search, filter, inspect and manage accident records.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-50">
                  <Search size={17} className="shrink-0 text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search records..."
                    className="w-full py-3 text-sm outline-none sm:w-44"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                  <Filter size={16} className="text-slate-400" />
                  <select
                    value={severity}
                    onChange={(event) => setSeverity(event.target.value)}
                    className="bg-transparent py-3 text-sm text-slate-600 outline-none"
                  >
                    <option value="all">All Severities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                  <ChevronDown size={16} className="text-slate-400" />
                  <select
                    value={sortOrder}
                    onChange={(event) => setSortOrder(event.target.value)}
                    className="bg-transparent py-3 text-sm text-slate-600 outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="id">Record ID</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3">
              <RefreshCw size={26} className="animate-spin text-cyan-600" />
              <p className="text-sm text-slate-500">
                Loading accident records...
              </p>
            </div>
          ) : error ? (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Unable to display records. Please check your backend connection
              and try refreshing.
            </div>
          ) : filteredAccidents.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="rounded-2xl bg-slate-100 p-5">
                <FileText size={32} className="text-slate-400" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#10213d]">
                {accidents.length === 0
                  ? "No accident records available"
                  : "No matching records found"}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {accidents.length === 0
                  ? "Your database does not contain any accident records yet."
                  : "Try another search term or change the severity filter."}
              </p>

              {accidents.length === 0 && (
                <Link
                  to="/add-accident"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#10213d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1b3b63]"
                >
                  <Plus size={17} />
                  Add First Record
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-4">Record ID</th>
                      <th className="px-5 py-4">Accident Type</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Severity</th>
                      <th className="px-5 py-4">Deaths</th>
                      <th className="px-5 py-4">Injuries</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAccidents.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-100 text-sm transition last:border-0 hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-4 font-bold text-[#10213d]">
                          #{item.id}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-700">
                          {item.accident_type || "Not specified"}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          <span className="flex max-w-[220px] items-center gap-2">
                            <MapPin size={15} className="shrink-0 text-cyan-600" />
                            <span className="truncate">
                              {item.location || "Not available"}
                            </span>
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          <span className="flex items-center gap-2 whitespace-nowrap">
                            <CalendarDays size={15} className="text-slate-400" />
                            {formatDate(item.accident_date)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${severityStyle(item.severity)}`}
                          >
                            {item.severity || "Unknown"}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-600">
                          {Number(item.deaths || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-600">
                          {Number(item.injuries || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedRecord(item)}
                              title="View record"
                              aria-label={`View record ${item.id}`}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              onClick={() => startEditing(item)}
                              title="Edit record"
                              aria-label={`Edit record ${item.id}`}
                              className="rounded-lg border border-slate-200 p-2 text-cyan-700 transition hover:border-cyan-200 hover:bg-cyan-50"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(item)}
                              disabled={deletingId === item.id}
                              title="Delete record"
                              aria-label={`Delete record ${item.id}`}
                              className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === item.id ? (
                                <RefreshCw size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-400 sm:flex-row">
                <span>
                  Showing {filteredAccidents.length} of {accidents.length} records
                </span>
                <span>
                  {dataSourcesCount} recorded data sources
                </span>
              </div>
            </>
          )}
        </section>

        {/* Record details modal */}
        {selectedRecord && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#10213d]/45 p-4 backdrop-blur-sm"
            onClick={() => setSelectedRecord(null)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="record-details-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                    Accident Record Details
                  </p>
                  <h2
                    id="record-details-title"
                    className="mt-2 text-2xl font-extrabold text-[#10213d]"
                  >
                    Record #{selectedRecord.id}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ["Accident Type", selectedRecord.accident_type],
                  ["Location", selectedRecord.location],
                  ["Date", formatDate(selectedRecord.accident_date)],
                  ["Severity", selectedRecord.severity],
                  ["Deaths", selectedRecord.deaths ?? 0],
                  ["Injuries", selectedRecord.injuries ?? 0],
                  ["Latitude", selectedRecord.latitude ?? "Not available"],
                  ["Longitude", selectedRecord.longitude ?? "Not available"],
                  ["Data Source", selectedRecord.data_source],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <p className="text-xs font-semibold text-slate-400">
                      {label}
                    </p>
                    <p className="mt-2 break-words text-sm font-semibold capitalize text-[#10213d]">
                      {value === null || value === undefined || value === ""
                        ? "Not available"
                        : String(value)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedRecord.description || "No description available."}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Close
                </button>

                <button
                  onClick={() => startEditing(selectedRecord)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#10213d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1b3b63]"
                >
                  <Pencil size={16} />
                  Edit Record
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Information panels */}
        <section className="grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
                <Database size={21} />
              </div>
              <h2 className="font-bold text-[#10213d]">
                Accident Data Management
              </h2>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Accident records are retrieved from the connected RoadGuard AI
              backend. Authorized users can review, update and delete records
              through the database API.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <ShieldCheck size={21} />
              </div>
              <h2 className="font-bold text-[#10213d]">
                Data Reliability
              </h2>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Accurate dates, locations, severity and source information help
              maintain useful accident records for road safety analysis.
            </p>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
              <Info size={16} className="mt-0.5 shrink-0 text-cyan-700" />
              Accident database records are separate from uploaded or
              processed PDF documents.
            </div>
          </article>
        </section>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 text-center sm:flex-row">
          <Link to="/" className="text-sm font-extrabold text-[#10213d]">
            RoadGuard <span className="text-cyan-600">AI</span>
          </Link>

          <p className="text-xs text-slate-400">
            © 2026 RoadGuard AI – Intelligent Road Safety Platform
          </p>

          <Link
            to="/dashboard"
            className="text-xs font-semibold text-slate-500 transition hover:text-cyan-700"
          >
            Back to Dashboard
          </Link>
        </footer>
      </main>
    </div>
  );
}
