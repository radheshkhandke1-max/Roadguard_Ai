
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MapPin,
  RefreshCw,
  AlertTriangle,
  Activity,
  Search,
  Map,
  Crosshair,
  ShieldAlert,
  Navigation,
  Filter,
  LocateFixed,
  Database,
  Info,
  TrendingUp,
  X,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import { getAccidentHotspots } from "../services/api";

const INDIA_CENTER = [20.5937, 78.9629];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const hasValidCoordinates = (item) => {
  const lat = Number(item.latitude);
  const lng = Number(item.longitude);

  return (
    item.latitude !== null &&
    item.latitude !== undefined &&
    item.latitude !== "" &&
    item.longitude !== null &&
    item.longitude !== "" &&
    item.longitude !== undefined &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

const getRiskLabel = (count) => {
  if (count >= 10) return "High";
  if (count >= 5) return "Medium";
  return "Low";
};

const getRiskColor = (count) => {
  if (count >= 10) return "#dc2626";
  if (count >= 5) return "#ea580c";
  return "#0284c7";
};

export default function AccidentHotspots() {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [minimumCount, setMinimumCount] = useState("2");
  const [riskFilter, setRiskFilter] = useState("All");

  const loadHotspots = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAccidentHotspots(
        Number(minimumCount)
      );

      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.hotspots)
          ? response.hotspots
          : [];

      setHotspots(records);
    } catch (err) {
      setError(
        err.message || "Unable to load accident hotspot information."
      );
      setHotspots([]);
    } finally {
      setLoading(false);
    }
  }, [minimumCount]);

  useEffect(() => {
    loadHotspots();
  }, [loadHotspots]);

  const filteredHotspots = useMemo(() => {
    return hotspots.filter((item) => {
      const count = Number(item.total_accidents || 0);
      const location = String(item.location || "").toLowerCase();

      const matchesSearch = location.includes(search.toLowerCase());
      const matchesCount = count >= Number(minimumCount);
      const matchesRisk =
        riskFilter === "All" || getRiskLabel(count) === riskFilter;

      return matchesSearch && matchesCount && matchesRisk;
    });
  }, [hotspots, search, minimumCount, riskFilter]);

  const validHotspots = useMemo(
    () => filteredHotspots.filter(hasValidCoordinates),
    [filteredHotspots]
  );

  const totalAccidents = hotspots.reduce(
    (sum, item) => sum + Number(item.total_accidents || 0),
    0
  );

  const totalDeaths = hotspots.reduce(
    (sum, item) => sum + Number(item.total_deaths || 0),
    0
  );

  const totalInjuries = hotspots.reduce(
    (sum, item) => sum + Number(item.total_injuries || 0),
    0
  );

  const highRiskCount = hotspots.filter(
    (item) => Number(item.total_accidents || 0) >= 10
  ).length;

  const mediumRiskCount = hotspots.filter((item) => {
    const count = Number(item.total_accidents || 0);
    return count >= 5 && count < 10;
  }).length;

  const lowRiskCount = hotspots.filter(
    (item) => Number(item.total_accidents || 0) < 5
  ).length;

  const mapCenter =
    validHotspots.length > 0
      ? [
          Number(validHotspots[0].latitude),
          Number(validHotspots[0].longitude),
        ]
      : INDIA_CENTER;

  const clearFilters = () => {
    setSearch("");
    setMinimumCount("2");
    setRiskFilter("All");
  };

  const hasActiveFilters =
    search !== "" || minimumCount !== "2" || riskFilter !== "All";

  return (
    <div className="min-h-screen bg-[#f4f7fc] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold tracking-wide text-blue-700">
              <MapPin size={14} />
              ROAD SAFETY INTELLIGENCE
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#10213d] sm:text-3xl">
              Accident Hotspots
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Explore geographically grouped accident records,
              identify accident-prone locations and understand
              recorded road safety risks.
            </p>
          </div>

          <button
            onClick={loadHotspots}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173b70] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102b54] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </section>

        {/* Database status */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Database size={21} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#10213d]">
                GPS Accident Database
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                This page uses individual accident records with
                geographical coordinates. National accident
                statistics are displayed separately in Analytics.
              </p>
            </div>
          </div>

          <StatusBadge
            loading={loading}
            error={error}
            count={hotspots.length}
          />
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<MapPin size={21} />}
            label="Identified Hotspots"
            value={hotspots.length}
            description="Geographical accident clusters"
            color="blue"
          />

          <StatCard
            icon={<Activity size={21} />}
            label="Total Accidents"
            value={totalAccidents}
            description="Across returned clusters"
            color="cyan"
          />

          <StatCard
            icon={<AlertTriangle size={21} />}
            label="Recorded Deaths"
            value={totalDeaths}
            description="Deaths in returned clusters"
            color="red"
          />

          <StatCard
            icon={<Crosshair size={21} />}
            label="Recorded Injuries"
            value={totalInjuries}
            description="Injuries in returned clusters"
            color="purple"
          />
        </section>

        {/* API error - separate from empty state */}
        {error && (
          <section className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="rounded-lg bg-red-100 p-2 text-red-700">
              <AlertTriangle size={20} />
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-bold text-red-800">
                Unable to load hotspot data
              </h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>

              <button
                onClick={loadHotspots}
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-red-800 hover:underline"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          </section>
        )}

        {/* Risk overview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#10213d]">
                Hotspot Risk Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Project-defined categories based on accidents per cluster.
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <ShieldAlert size={21} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <RiskCard
              label="High Risk"
              count={highRiskCount}
              color="red"
              description="10 or more accidents"
            />

            <RiskCard
              label="Medium Risk"
              count={mediumRiskCount}
              color="orange"
              description="5 to 9 accidents"
            />

            <RiskCard
              label="Low Risk"
              count={lowRiskCount}
              color="blue"
              description="Fewer than 5 accidents"
            />
          </div>

          <p className="mt-4 text-xs text-slate-400">
            These are project-defined indicators, not official
            government risk classifications.
          </p>
        </section>

        {/* Search and filters */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <Filter size={17} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#10213d]">
                Search and Filter Hotspots
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Narrow down accident clusters using location and risk.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search location..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={minimumCount}
              onChange={(e) => setMinimumCount(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="1">Minimum 1 accident</option>
              <option value="2">Minimum 2 accidents</option>
              <option value="5">Minimum 5 accidents</option>
              <option value="10">Minimum 10 accidents</option>
            </select>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">All risk levels</option>
              <option value="High">High risk</option>
              <option value="Medium">Medium risk</option>
              <option value="Low">Low risk</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <strong className="text-[#10213d]">
                {filteredHotspots.length}
              </strong>{" "}
              of {hotspots.length} returned clusters
            </p>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 transition hover:text-blue-900"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* Interactive map */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Map size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-[#10213d]">
                  Geographical Hotspot Map
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Accident clusters plotted using recorded GPS coordinates.
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
              <LocateFixed size={15} />
              {validHotspots.length} mapped locations
            </div>
          </div>

          <div className="relative h-[390px] w-full sm:h-[480px]">
            <MapContainer
              key={`${mapCenter[0]}-${mapCenter[1]}`}
              center={mapCenter}
              zoom={validHotspots.length > 0 ? 7 : 5}
              scrollWheelZoom
              zoomControl={false}
              className="z-0 h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <ZoomControl position="topright" />

              {validHotspots.map((item, index) => {
                const count = Number(item.total_accidents || 0);
                const color = getRiskColor(count);

                return (
                  <CircleMarker
                    key={`${item.latitude}-${item.longitude}-${index}`}
                    center={[
                      Number(item.latitude),
                      Number(item.longitude),
                    ]}
                    radius={Math.min(8 + count * 1.5, 25)}
                    pathOptions={{
                      color,
                      fillColor: color,
                      fillOpacity: 0.55,
                      weight: 2,
                    }}
                  >
                    <Popup>
                      <div className="min-w-44 space-y-2 text-sm">
                        <strong className="block text-slate-900">
                          {item.location || "Recorded location"}
                        </strong>

                        <PopupRow
                          label="Accidents"
                          value={count}
                        />
                        <PopupRow
                          label="Deaths"
                          value={item.total_deaths}
                        />
                        <PopupRow
                          label="Injuries"
                          value={item.total_injuries}
                        />

                        <span
                          className="inline-block rounded-full px-3 py-1 text-xs font-bold"
                          style={{
                            color,
                            backgroundColor: `${color}18`,
                          }}
                        >
                          {getRiskLabel(count)} Risk
                        </span>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>

            {/* Show empty state only after a successful API response */}
            {!loading && !error && validHotspots.length === 0 && (
              <div className="absolute inset-0 z-[500] flex items-center justify-center bg-slate-50/75 p-4">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-lg">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <MapPin size={28} />
                  </div>

                  <h3 className="text-lg font-bold text-[#10213d]">
                    No GPS hotspots available yet
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    No matching geographically located accident
                    clusters were returned by the database.
                    Markers will appear when records with valid
                    GPS coordinates are available.
                  </p>

                  <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                    The default India map view is an overview.
                    It does not represent your current GPS location.
                  </div>
                </div>
              </div>
            )}

            {loading && (
              <div className="absolute inset-0 z-[500] flex items-center justify-center bg-white/70">
                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-center shadow-sm">
                  <RefreshCw
                    size={24}
                    className="mx-auto mb-2 animate-spin text-blue-600"
                  />
                  <p className="text-sm font-semibold text-slate-700">
                    Loading hotspot data...
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-100 px-5 py-4 sm:px-6">
            <span className="text-xs font-bold text-slate-600">
              Risk Legend
            </span>
            <Legend color="#dc2626" label="High Risk" />
            <Legend color="#ea580c" label="Medium Risk" />
            <Legend color="#0284c7" label="Low Risk" />
          </div>
        </section>

        {/* Hotspot records table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-base font-bold text-[#10213d]">
                Recorded Hotspot Locations
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Accident counts, reported fatalities and injuries.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Navigation size={15} className="text-blue-600" />
              {filteredHotspots.length} records
            </div>
          </div>

          {loading ? (
            <div className="p-14 text-center">
              <RefreshCw
                size={25}
                className="mx-auto mb-3 animate-spin text-blue-600"
              />
              <p className="text-sm font-medium text-slate-600">
                Loading hotspot information...
              </p>
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <AlertTriangle
                size={28}
                className="mx-auto mb-3 text-red-500"
              />
              <h3 className="font-bold text-slate-700">
                Hotspot records could not be loaded
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Check the backend connection and try refreshing the data.
              </p>
            </div>
          ) : filteredHotspots.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                <Database size={24} />
              </div>

              <h3 className="font-bold text-slate-700">
                {hotspots.length === 0
                  ? "No hotspot records available"
                  : "No matching records found"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {hotspots.length === 0
                  ? "Individual GPS accident records have not been added to the database yet."
                  : "Try changing your search or filter settings to find matching records."}
              </p>

              {hotspots.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#f5f8fc] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-5 py-4">Accidents</th>
                    <th className="px-5 py-4">Deaths</th>
                    <th className="px-5 py-4">Injuries</th>
                    <th className="px-5 py-4">Risk Level</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredHotspots.map((item, index) => {
                    const count = Number(item.total_accidents || 0);
                    const color = getRiskColor(count);

                    return (
                      <tr
                        key={`${item.latitude}-${item.longitude}-${index}`}
                        className="transition hover:bg-blue-50/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                              <MapPin size={17} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {item.location || "Location not specified"}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {hasValidCoordinates(item)
                                  ? `${item.latitude}, ${item.longitude}`
                                  : "Coordinates unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-bold text-slate-800">
                          {formatNumber(count)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {formatNumber(item.total_deaths)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {formatNumber(item.total_injuries)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold"
                            style={{
                              color,
                              backgroundColor: `${color}15`,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            {getRiskLabel(count)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Information note */}
        <section className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-blue-700"
          />

          <p className="text-xs leading-6 text-slate-600">
            <strong className="text-[#10213d]">
              Data and classification:
            </strong>{" "}
            Hotspots are calculated from individual accident records
            grouped by approximate GPS coordinates. Risk categories
            are project-defined indicators for analysis and are not
            official government safety classifications. National
            accident statistics are available separately in Analytics.
          </p>
        </section>
      </div>
    </div>
  );
}

function StatusBadge({ loading, error, count }) {
  const style = loading
    ? "bg-blue-50 text-blue-700"
    : error
      ? "bg-red-50 text-red-700"
      : count > 0
        ? "bg-green-50 text-green-700"
        : "bg-amber-50 text-amber-700";

  const label = loading
    ? "Checking records"
    : error
      ? "Connection issue"
      : count > 0
        ? "Records available"
        : "Awaiting GPS records";

  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${style}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  );
}

function StatCard({ icon, label, value, description, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    cyan: "bg-cyan-50 text-cyan-700",
    red: "bg-red-50 text-red-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${styles[color]}`}>
          {icon}
        </div>

        <TrendingUp
          size={17}
          className="text-slate-300 transition group-hover:text-blue-600"
        />
      </div>

      <p className="mt-5 text-2xl font-bold tracking-tight text-[#10213d]">
        {formatNumber(value)}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function RiskCard({ label, count, color, description }) {
  const styles = {
    red: "border-red-100 bg-red-50 text-red-700",
    orange: "border-orange-100 bg-orange-50 text-orange-700",
    blue: "border-blue-100 bg-blue-50 text-blue-700",
  };

  return (
    <div className={`rounded-xl border p-4 ${styles[color]}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold">{label}</p>
        <span className="text-2xl font-bold">
          {formatNumber(count)}
        </span>
      </div>

      <p className="mt-2 text-xs opacity-80">{description}</p>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-3 w-3 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="text-xs font-medium text-slate-600">
        {label}
      </span>
    </div>
  );
}

function PopupRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span>{label}</span>
      <strong>{formatNumber(value)}</strong>
    </div>
  );
}
