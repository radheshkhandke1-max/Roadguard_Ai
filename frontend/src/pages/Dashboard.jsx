
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  MapPin,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  FileText,
  TrendingUp,
  PlusCircle,
  BarChart3,
  Database,
  CheckCircle2,
  Wifi,
  Sparkles,
  Navigation,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  getAccidentStatistics,
  getAccidentHotspots,
  getBackendHealth,
  getIndiaStatisticsOverview,
  getIndiaAccidentsByYear,
  getTopAccidentStates,
} from "../services/api";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

export default function Dashboard() {
  const [statistics, setStatistics] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [backendStatus, setBackendStatus] = useState("Checking");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [indiaOverview, setIndiaOverview] = useState(null);
  const [yearlyData, setYearlyData] = useState([]);
  const [topStates, setTopStates] = useState([]);
  const [indiaError, setIndiaError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    setIndiaError("");

    const results = await Promise.allSettled([
      getAccidentStatistics(),
      getAccidentHotspots(),
      getBackendHealth(),
      getIndiaStatisticsOverview(),
      getIndiaAccidentsByYear(),
      getTopAccidentStates(2024, 5),
    ]);

    if (results[0].status === "fulfilled") {
      setStatistics(results[0].value);
    } else {
      setError(
        results[0].reason?.message ||
          "Unable to load accident statistics."
      );
    }

    if (results[1].status === "fulfilled") {
      const data = results[1].value;
      setHotspots(
        Array.isArray(data) ? data : data?.hotspots || []
      );
    }

    setBackendStatus(
      results[2].status === "fulfilled"
        ? "Connected"
        : "Unavailable"
    );

    if (results[3].status === "fulfilled") {
      setIndiaOverview(results[3].value);
    } else {
      setIndiaError("Unable to load India accident overview.");
    }

    if (results[4].status === "fulfilled") {
      setYearlyData(
        Array.isArray(results[4].value)
          ? results[4].value
          : []
      );
    } else {
      setIndiaError("Unable to load yearly accident trends.");
    }

    if (results[5].status === "fulfilled") {
      setTopStates(
        Array.isArray(results[5].value)
          ? results[5].value
          : []
      );
    } else {
      setIndiaError("Unable to load top accident-prone states.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalAccidents = Number(
    statistics?.total_accidents || 0
  );
  const highSeverity = Number(
    statistics?.high_severity_accidents || 0
  );
  const deaths = Number(statistics?.total_deaths || 0);
  const injuries = Number(statistics?.total_injuries || 0);

  const mapHotspots = hotspots.filter(
    (item) =>
      Number.isFinite(Number(item.latitude)) &&
      Number.isFinite(Number(item.longitude)) &&
      Number(item.latitude) >= -90 &&
      Number(item.latitude) <= 90 &&
      Number(item.longitude) >= -180 &&
      Number(item.longitude) <= 180
  );

  const mapCenter =
    mapHotspots.length > 0
      ? [
          Number(mapHotspots[0].latitude),
          Number(mapHotspots[0].longitude),
        ]
      : [20.5937, 78.9629];

  const maxYearlyAccidents = Math.max(
    ...yearlyData.map((item) =>
      Number(item.total_accidents || 0)
    ),
    1
  );

  const maxStateAccidents = Math.max(
    ...topStates.map((item) =>
      Number(item.accidents || 0)
    ),
    1
  );

  const projectCards = [
    {
      title: "Total Accidents",
      value: totalAccidents,
      description: "Recorded accident reports",
      icon: Activity,
      iconStyle: "bg-blue-50 text-blue-700",
      accent: "border-l-blue-600",
    },
    {
      title: "High-Risk Accidents",
      value: highSeverity,
      description: "Reports marked as high severity",
      icon: AlertTriangle,
      iconStyle: "bg-orange-50 text-orange-600",
      accent: "border-l-orange-500",
    },
    {
      title: "Recorded Deaths",
      value: deaths,
      description: "Deaths reported in project records",
      icon: ShieldCheck,
      iconStyle: "bg-red-50 text-red-600",
      accent: "border-l-red-500",
    },
    {
      title: "Recorded Injuries",
      value: injuries,
      description: "Injuries reported in project records",
      icon: PlusCircle,
      iconStyle: "bg-cyan-50 text-cyan-700",
      accent: "border-l-cyan-500",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4F7FB] px-4 py-6 text-[#172B4D] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-8">

        {/* Welcome section */}
        <section className="relative overflow-hidden rounded-3xl bg-[#10213D] p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                <Sparkles size={14} />
                ROADGUARD AI MONITORING PLATFORM
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Your Road Safety Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
                Monitor accident reports, explore high-risk locations
                and understand road accident trends through your
                RoadGuard AI platform.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/location"
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-[#10213D] shadow-sm transition hover:bg-cyan-300"
                >
                  <Navigation size={17} />
                  Live Location
                </Link>

                <Link
                  to="/hotspots"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Explore Hotspots
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm lg:min-w-64">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-100">
                  Backend connection
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    backendStatus === "Connected"
                      ? "bg-emerald-400"
                      : backendStatus === "Unavailable"
                      ? "bg-red-400"
                      : "animate-pulse bg-amber-400"
                  }`}
                />
              </div>

              <div className="flex items-center gap-2">
                <Wifi size={21} className="text-cyan-300" />
                <span className="text-xl font-bold">
                  {backendStatus}
                </span>
              </div>

              <p className="text-xs leading-5 text-blue-100/70">
                {backendStatus === "Connected"
                  ? "Your project backend is responding."
                  : backendStatus === "Unavailable"
                  ? "Unable to reach the backend. Check the server."
                  : "Checking backend availability..."}
              </p>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh dashboard
              </button>
            </div>
          </div>
        </section>

        {/* Backend error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Project statistics unavailable</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Project statistics */}
        <section>
          <SectionHeading
            eyebrow="PROJECT OVERVIEW"
            title="Accident Report Summary"
            description="An overview of accident information recorded in your project database."
            icon={Activity}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {projectCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className={`rounded-2xl border border-slate-200 border-l-4 ${card.accent} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${card.iconStyle}`}>
                      <Icon size={21} />
                    </div>

                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Project data
                    </span>
                  </div>

                  <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#10213D]">
                    {loading ? "—" : formatNumber(card.value)}
                  </p>

                  <h3 className="mt-1 text-sm font-bold text-slate-700">
                    {card.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* India national dataset */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="NATIONAL ACCIDENT DATASET"
              title="India Road Accident Statistics"
              description="State-level accident records from 2020 to 2024."
              icon={Database}
            />

            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 size={15} />
              Dataset: 2020–2024
            </span>
          </div>

          {indiaError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              {indiaError}
            </div>
          )}

          {/* National summary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <NationalCard
              title="Total recorded accidents"
              value={indiaOverview?.total_accidents}
              description="Combined state totals across available years"
              icon={Activity}
              iconStyle="bg-blue-50 text-blue-700"
              loading={loading}
            />

            <NationalCard
              title="States and UTs"
              value={indiaOverview?.total_states}
              description="State-level records in the dataset"
              icon={MapPin}
              iconStyle="bg-cyan-50 text-cyan-700"
              loading={loading}
            />

            <NationalCard
              title="Available records"
              value={indiaOverview?.available_records}
              description="State and year entries with accident data"
              icon={FileText}
              iconStyle="bg-indigo-50 text-indigo-700"
              loading={loading}
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            {/* Yearly chart */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#10213D]">
                    Accidents by Year
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Combined state totals for each year
                  </p>
                </div>

                <span className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                  <BarChart3 size={20} />
                </span>
              </div>

              {loading ? (
                <ChartMessage message="Loading yearly statistics..." />
              ) : yearlyData.length === 0 ? (
                <ChartMessage message="No yearly statistics available." />
              ) : (
                <>
                  <div className="mt-7 flex h-56 items-end justify-around gap-3 border-b border-slate-100 px-2">
                    {yearlyData.map((item) => {
                      const value = Number(item.total_accidents || 0);
                      const height = Math.max(
                        3,
                        (value / maxYearlyAccidents) * 100
                      );

                      return (
                        <div
                          key={item.year}
                          className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="text-center text-[10px] font-semibold text-slate-500 sm:text-xs">
                            {formatNumber(value)}
                          </span>

                          <div className="flex h-full w-full items-end justify-center">
                            <div
                              className="w-full max-w-14 rounded-t-lg bg-gradient-to-t from-blue-700 to-cyan-400 transition-all duration-300 group-hover:from-blue-800 group-hover:to-cyan-300"
                              style={{ height: `${height}%` }}
                              title={`${item.year}: ${formatNumber(value)} accidents`}
                            />
                          </div>

                          <span className="pb-2 text-xs font-bold text-slate-600">
                            {item.year}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                    Source: Imported state-level accident dataset
                  </div>
                </>
              )}
            </section>

            {/* Top states */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#10213D]">
                    Top Accident-Prone States
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Highest recorded totals in 2024
                  </p>
                </div>

                <span className="rounded-lg bg-orange-50 p-2.5 text-orange-600">
                  <TrendingUp size={20} />
                </span>
              </div>

              {loading ? (
                <ChartMessage message="Loading state rankings..." />
              ) : topStates.length === 0 ? (
                <ChartMessage message="No state rankings available." />
              ) : (
                <div className="mt-6 space-y-5">
                  {topStates.map((item, index) => {
                    const value = Number(item.accidents || 0);
                    const width = Math.max(
                      2,
                      (value / maxStateAccidents) * 100
                    );

                    return (
                      <div key={item.state}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                              {index + 1}
                            </span>

                            <span className="truncate text-sm font-semibold text-slate-700">
                              {item.state}
                            </span>
                          </div>

                          <span className="shrink-0 text-sm font-bold text-[#10213D]">
                            {formatNumber(value)}
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-700 to-cyan-400 transition-all duration-500"
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="text-xs leading-5 text-blue-900">
              <strong>Dataset information:</strong> These figures are
              aggregated state-level statistics. They are separate from
              user-submitted accident reports and do not represent
              individual GPS accident locations.
            </p>
          </div>
        </section>

        {/* Hotspot map and list */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h2 className="text-base font-bold text-[#10213D]">
                  Accident Hotspot Map
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Recorded accident clusters with valid coordinates
                </p>
              </div>

              <span className="rounded-lg bg-cyan-50 p-2.5 text-cyan-700">
                <MapPin size={20} />
              </span>
            </div>

            <div className="relative h-[360px] sm:h-[420px]">
              <MapContainer
                key={`${mapCenter[0]}-${mapCenter[1]}`}
                center={mapCenter}
                zoom={mapHotspots.length > 0 ? 7 : 5}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {mapHotspots.map((item, index) => (
                  <CircleMarker
                    key={`${item.latitude}-${item.longitude}-${index}`}
                    center={[
                      Number(item.latitude),
                      Number(item.longitude),
                    ]}
                    radius={Math.min(
                      9 + Number(item.total_accidents || 0),
                      24
                    )}
                    pathOptions={{
                      color:
                        Number(item.total_accidents || 0) >= 10
                          ? "#DC2626"
                          : "#D97706",
                      fillColor:
                        Number(item.total_accidents || 0) >= 10
                          ? "#EF4444"
                          : "#F59E0B",
                      fillOpacity: 0.55,
                    }}
                  >
                    <Popup>
                      <strong>
                        {item.location || "Recorded location"}
                      </strong>
                      <p>Accidents: {item.total_accidents}</p>
                      <p>Deaths: {item.total_deaths || 0}</p>
                      <p>Injuries: {item.total_injuries || 0}</p>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>

              {!loading && mapHotspots.length === 0 && (
                <div className="absolute inset-0 z-[500] flex items-center justify-center bg-white/80 p-4">
                  <div className="max-w-xs rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <MapPin size={24} />
                    </span>

                    <p className="mt-4 text-sm font-bold text-[#10213D]">
                      No hotspot coordinates available
                    </p>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Accident locations will appear here when records
                      containing valid GPS coordinates are available.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-4 sm:px-6">
              <Link
                to="/hotspots"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:gap-3 hover:text-cyan-700"
              >
                Explore all hotspots
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Hotspot preview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#10213D]">
                  Top Hotspots
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Locations with repeated accidents
                </p>
              </div>

              <span className="rounded-lg bg-orange-50 p-2.5 text-orange-600">
                <TrendingUp size={20} />
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {loading ? (
                <ChartMessage message="Loading hotspot records..." />
              ) : hotspots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                  <MapPin
                    size={26}
                    className="mx-auto text-slate-400"
                  />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No hotspot records
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Hotspots will appear when accident records meet
                    the backend grouping threshold.
                  </p>
                </div>
              ) : (
                hotspots.slice(0, 5).map((item, index) => (
                  <div
                    key={`${item.latitude}-${item.longitude}-${index}`}
                    className="flex items-center gap-3 border-b border-slate-100 pb-4 last:border-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <MapPin size={17} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {item.location || "Location not specified"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.total_accidents} recorded accidents
                      </p>
                    </div>

                    <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700">
                      {item.total_accidents}
                    </span>
                  </div>
                ))
              )}
            </div>

            <Link
              to="/hotspots"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:gap-3 hover:text-cyan-700"
            >
              View all locations
              <ArrowRight size={16} />
            </Link>
          </section>
        </section>

        {/* Quick access */}
        <section>
          <SectionHeading
            eyebrow="NAVIGATION"
            title="Quick Access"
            description="Navigate directly to important RoadGuard AI features."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <QuickLink
              to="/location"
              icon={MapPin}
              title="Live Location"
              description="Access your device location"
            />

            <QuickLink
              to="/analytics"
              icon={Activity}
              title="Analytics"
              description="Explore accident statistics"
            />

            <QuickLink
              to="/reports"
              icon={FileText}
              title="Accident Reports"
              description="Manage recorded accident reports"
            />

            <QuickLink
              to="/safety"
              icon={ShieldCheck}
              title="Road Safety"
              description="Read useful safety information"
            />
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 pt-5">
          <p className="text-center text-xs leading-6 text-slate-500">
            RoadGuard AI · Dashboard information is retrieved from
            your project backend. Statistics represent recorded
            project data, not all real-world road accidents.
            The map's default view is a general India map, not
            your current GPS position.
          </p>
        </footer>
      </div>
    </main>
  );
}

function SectionHeading({ eyebrow, title, description, icon: Icon }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-blue-700">
        {Icon && <Icon size={15} />}
        {eyebrow}
      </div>

      <h2 className="text-xl font-bold tracking-tight text-[#10213D]">
        {title}
      </h2>

      <p className="mt-1.5 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function NationalCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
  loading,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">
          {title}
        </span>

        <span className={`rounded-lg p-2.5 ${iconStyle}`}>
          <Icon size={20} />
        </span>
      </div>

      <p className="mt-5 text-2xl font-extrabold tracking-tight text-[#10213D]">
        {loading ? "—" : formatNumber(value)}
      </p>

      <p className="mt-1.5 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function ChartMessage({ message }) {
  return (
    <div className="flex min-h-48 items-center justify-center text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function QuickLink({ to, icon: Icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
        <Icon size={21} />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-[#10213D]">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <ArrowRight
        size={17}
        className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
      />
    </Link>
  );
}
