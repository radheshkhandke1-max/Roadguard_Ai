
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  RefreshCw,
  TrendingUp,
  ShieldAlert,
  BarChart3,
  MapPin,
  Database,
  Globe,
  ArrowUpRight,
  Info,
  Brain,
  Target,
  Gauge,
  CheckCircle2,
  Sparkles,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";

import {
  getAccidentStatistics,
  getAccidentsBySeverity,
  getIndiaStatisticsOverview,
  getIndiaAccidentsByYear,
  getIndiaAccidentsByState,
  getTopAccidentStates,
} from "../services/api";

import {
  getMLStates,
  getMLEvaluation,
  getMLStateForecast,
} from "../services/mlApi";

const YEARS = [2020, 2021, 2022, 2023, 2024];
const FORECAST_YEARS = [2025, 2026, 2027, 2028, 2029, 2030];

const numberFormat = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const chartTooltipStyle = {
  backgroundColor: "#ffffff",
  border: "1px solid #dbe5f0",
  borderRadius: "12px",
  padding: "10px 14px",
  boxShadow: "0 10px 30px rgba(16, 33, 61, 0.10)",
  fontSize: "12px",
};

const formatTooltip = (value) => numberFormat(value);

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [yearData, setYearData] = useState([]);
  const [stateData, setStateData] = useState([]);
  const [topStates, setTopStates] = useState([]);
  const [projectStats, setProjectStats] = useState(null);
  const [severityData, setSeverityData] = useState([]);

  const [selectedYear, setSelectedYear] = useState(2024);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mlStates, setMlStates] = useState([]);
  const [selectedMLState, setSelectedMLState] = useState("Maharashtra");
  const [forecastYear, setForecastYear] = useState(2025);
  const [forecast, setForecast] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [mlLoading, setMlLoading] = useState(true);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [mlError, setMlError] = useState("");

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        indiaOverview,
        indiaYears,
        indiaStates,
        indiaTopStates,
        projectStatistics,
        severity,
      ] = await Promise.all([
        getIndiaStatisticsOverview(),
        getIndiaAccidentsByYear(),
        getIndiaAccidentsByState(selectedYear),
        getTopAccidentStates(selectedYear, 10),
        getAccidentStatistics(),
        getAccidentsBySeverity(),
      ]);

      setOverview(indiaOverview);
      setYearData(indiaYears);
      setStateData(indiaStates);
      setTopStates(indiaTopStates);
      setProjectStats(projectStatistics);
      setSeverityData(severity);
    } catch (err) {
      setError(err.message || "Unable to load accident analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [selectedYear]);

  useEffect(() => {
    let active = true;

    const loadMLInformation = async () => {
      try {
        setMlLoading(true);
        setMlError("");

        const [statesResponse, evaluationResponse] = await Promise.all([
          getMLStates(),
          getMLEvaluation(),
        ]);

        if (!active) return;

        const availableStates = statesResponse.states || [];

        setMlStates(availableStates);
        setEvaluation(evaluationResponse);

        if (
          availableStates.length > 0 &&
          !availableStates.includes(selectedMLState)
        ) {
          setSelectedMLState(availableStates[0]);
        }
      } catch (err) {
        if (active) {
          setMlError(
            err.message || "Unable to load AI forecasting information."
          );
        }
      } finally {
        if (active) setMlLoading(false);
      }
    };

    loadMLInformation();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMLState) return;

    let active = true;

    const loadForecast = async () => {
      try {
        setForecastLoading(true);
        setMlError("");
        setForecast(null);

        const result = await getMLStateForecast(
          selectedMLState,
          forecastYear
        );

        if (active) setForecast(result);
      } catch (err) {
        if (active) {
          setMlError(
            err.message || "Unable to generate the selected forecast."
          );
        }
      } finally {
        if (active) setForecastLoading(false);
      }
    };

    loadForecast();

    return () => {
      active = false;
    };
  }, [selectedMLState, forecastYear]);

  const selectedYearData = yearData.find(
    (item) => Number(item.year) === selectedYear
  );

  const sortedStates = [...stateData].sort(
    (a, b) => Number(b.accidents || 0) - Number(a.accidents || 0)
  );

  const severityCounts = {
    high: 0,
    medium: 0,
    low: 0,
    unknown: 0,
  };

  severityData.forEach((item) => {
    const key = (item.severity || "unknown").toLowerCase();

    if (Object.prototype.hasOwnProperty.call(severityCounts, key)) {
      severityCounts[key] += Number(item.total_accidents || 0);
    } else {
      severityCounts.unknown += Number(item.total_accidents || 0);
    }
  });

  const severityTotal = Object.values(severityCounts).reduce(
    (sum, value) => sum + value,
    0
  );

  const severityItems = [
    {
      label: "High Severity",
      value: severityCounts.high,
      color: "bg-red-500",
      text: "text-red-700",
      dot: "bg-red-500",
    },
    {
      label: "Medium Severity",
      value: severityCounts.medium,
      color: "bg-orange-500",
      text: "text-orange-700",
      dot: "bg-orange-500",
    },
    {
      label: "Low Severity",
      value: severityCounts.low,
      color: "bg-blue-500",
      text: "text-blue-700",
      dot: "bg-blue-500",
    },
    {
      label: "Unknown Severity",
      value: severityCounts.unknown,
      color: "bg-slate-400",
      text: "text-slate-600",
      dot: "bg-slate-400",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7fb] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* PAGE HEADER */}
        <section className="relative overflow-hidden rounded-3xl border border-[#dce6f1] bg-white shadow-sm">
          <div className="absolute inset-y-0 right-0 hidden w-2/5 bg-gradient-to-l from-[#eaf6fc] to-transparent md:block" />
          <div className="absolute -right-12 -top-24 h-64 w-64 rounded-full bg-cyan-100/40 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">
                <Activity size={14} />
                Road Safety Intelligence
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-[#10213d] sm:text-3xl">
                Accident Analytics
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
                Understand Indian road accident patterns through state-wise
                statistics, interactive visualizations and recorded RoadGuard
                AI reports.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <HeaderTag icon={<Database size={13} />}>
                  MoRTH Dataset
                </HeaderTag>
                <HeaderTag>2020–2024</HeaderTag>
                <HeaderTag icon={<Globe size={13} />}>India</HeaderTag>
              </div>
            </div>

            <button
              onClick={loadAnalytics}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#102d50] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-950/10 transition hover:bg-[#1b4778] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Analytics
            </button>
          </div>
        </section>

        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Unable to load analytics</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* NATIONAL STATISTICS */}
        <section className="space-y-5">
          <SectionHeading
            icon={<Globe size={21} />}
            eyebrow="National accident dataset"
            title="India Road Accident Statistics"
            description="State-wise accident information from the Ministry of Road Transport and Highways dataset."
          />

          {/* YEAR SELECTOR */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dce6f1] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#edf4ff] p-3 text-[#1d4e89]">
                <CalendarDays size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#10213d]">
                  Reporting year
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Select a year to update state-wise rankings and comparisons.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">
                Select year
              </span>
              <select
                value={selectedYear}
                onChange={(event) =>
                  setSelectedYear(Number(event.target.value))
                }
                className="min-w-32 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-[#10213d] outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
              >
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* NATIONAL SUMMARY CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Activity size={20} />}
              label={`Accidents in ${selectedYear}`}
              value={selectedYearData?.total_accidents}
              loading={loading}
              color="blue"
              caption="Selected reporting year"
            />

            <StatCard
              icon={<MapPin size={20} />}
              label="States / UTs"
              value={overview?.total_states}
              loading={loading}
              color="purple"
              caption="Covered in dataset"
            />

            <StatCard
              icon={<Database size={20} />}
              label="Available Data Records"
              value={overview?.available_records}
              loading={loading}
              color="orange"
              caption="Valid state-year entries"
            />

            <StatCard
              icon={<TrendingUp size={20} />}
              label="Total Accidents (2020–24)"
              value={overview?.total_accidents}
              loading={loading}
              color="cyan"
              caption="Combined available years"
            />
          </div>

          {/* YEARLY TREND */}
          <ChartCard
            title="Year-wise Accident Trend"
            subtitle="Reported accident totals across available states and UTs"
            icon={<TrendingUp size={20} />}
            tag="2020–2024"
          >
            {loading ? (
              <ChartEmpty text="Loading yearly statistics..." />
            ) : yearData.length === 0 ? (
              <ChartEmpty text="No yearly statistics available." />
            ) : (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={yearData}
                    margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#e7edf5"
                    />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickMargin={12}
                    />
                    <YAxis
                      tickFormatter={(value) =>
                        `${(value / 100000).toFixed(1)}L`
                      }
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={48}
                    />
                    <Tooltip
                      contentStyle={chartTooltipStyle}
                      formatter={formatTooltip}
                      labelFormatter={(label) => `Year: ${label}`}
                    />
                    <Legend verticalAlign="top" align="right" height={35} />
                    <Line
                      type="monotone"
                      dataKey="total_accidents"
                      name="Reported accidents"
                      stroke="#2563eb"
                      strokeWidth={3}
                      activeDot={{
                        r: 7,
                        strokeWidth: 3,
                        stroke: "#ffffff",
                      }}
                      dot={{
                        r: 5,
                        fill: "#2563eb",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          {/* TOP STATES */}
          <ChartCard
            title="Top 10 Accident-Prone States"
            subtitle={`States ranked by reported accident count in ${selectedYear}`}
            icon={<BarChart3 size={20} />}
            tag={String(selectedYear)}
          >
            {loading ? (
              <ChartEmpty text="Loading state statistics..." />
            ) : topStates.length === 0 ? (
              <ChartEmpty text="No state statistics available." />
            ) : (
              <div className="h-[390px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topStates}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      horizontal={false}
                      stroke="#e7edf5"
                    />
                    <XAxis
                      type="number"
                      tickFormatter={(value) =>
                        `${(value / 1000).toFixed(0)}K`
                      }
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="state"
                      width={130}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={chartTooltipStyle}
                      formatter={formatTooltip}
                    />
                    <Bar
                      dataKey="accidents"
                      name="Reported accidents"
                      fill="#2563eb"
                      radius={[0, 7, 7, 0]}
                      barSize={19}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          {/* RANKING TABLE */}
          <section className="overflow-hidden rounded-2xl border border-[#dce6f1] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="font-bold text-[#10213d]">
                  Top 10 State Ranking
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Reported accident counts for {selectedYear}
                </p>
              </div>
              <span className="w-fit rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">
                {selectedYear} Rankings
              </span>
            </div>

            {loading ? (
              <ChartEmpty text="Loading state rankings..." />
            ) : topStates.length === 0 ? (
              <ChartEmpty text="No state statistics available." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead className="bg-[#f5f8fc]">
                    <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">Rank</th>
                      <th className="px-5 py-4">State / UT</th>
                      <th className="px-5 py-4 text-right">Accidents</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topStates.map((item, index) => (
                      <tr
                        key={item.state}
                        className="border-t border-slate-100 transition hover:bg-blue-50/40"
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                              index === 0
                                ? "bg-[#102d50] text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-700">
                          {item.state}
                        </td>
                        <td className="px-5 py-4 text-right font-bold tabular-nums text-[#10213d]">
                          {numberFormat(item.accidents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ALL STATE COMPARISON */}
          <ChartCard
            title="State-wise Accident Comparison"
            subtitle={`Reported accident counts for all available states and UTs in ${selectedYear}`}
            icon={<Globe size={20} />}
            tag={`${sortedStates.length} States / UTs`}
          >
            {loading ? (
              <ChartEmpty text="Loading state comparison..." />
            ) : sortedStates.length === 0 ? (
              <ChartEmpty text="No state data available." />
            ) : (
              <div className="h-[650px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sortedStates}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      horizontal={false}
                      stroke="#e7edf5"
                    />
                    <XAxis
                      type="number"
                      tickFormatter={(value) =>
                        `${(value / 1000).toFixed(0)}K`
                      }
                      tick={{ fill: "#64748b", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="state"
                      width={135}
                      interval={0}
                      tick={{ fill: "#475569", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={chartTooltipStyle}
                      formatter={formatTooltip}
                    />
                    <Bar
                      dataKey="accidents"
                      name="Reported accidents"
                      fill="#0891b2"
                      radius={[0, 5, 5, 0]}
                      barSize={13}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          <InfoPanel title="About this dataset">
            These figures come from the imported MoRTH state-wise dataset.
            National aggregate records are excluded from state comparisons to
            avoid double counting. They represent reported state-level totals,
            not individual GPS accident locations.
          </InfoPanel>
        </section>

        {/* AI FORECASTING */}
        <section className="space-y-5 border-t border-[#dce6f1] pt-8">
          <SectionHeading
            icon={<Brain size={21} />}
            eyebrow="Machine learning intelligence"
            title="AI Accident Forecasting"
            description="Explore experimental state-wise accident trend forecasts generated using historical MoRTH data from 2020–2024."
          />

          {/* FORECAST CONTROLS */}
          <div className="rounded-2xl border border-[#dce6f1] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-[#edf4ff] p-3 text-[#1d4e89]">
                <Target size={21} />
              </div>
              <div>
                <h3 className="font-bold text-[#10213d]">
                  Configure prediction
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Choose a state and future year to generate a forecast.
                </p>
              </div>
            </div>

            {mlLoading ? (
              <ChartEmpty text="Loading ML model and available states..." />
            ) : mlError && mlStates.length === 0 ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {mlError}
              </div>
            ) : mlStates.length === 0 ? (
              <ChartEmpty text="No states are currently available for forecasting." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Select state / UT
                  </label>
                  <select
                    value={selectedMLState}
                    onChange={(event) =>
                      setSelectedMLState(event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#10213d] outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  >
                    {mlStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-slate-600">
                    Forecast year
                  </label>
                  <select
                    value={forecastYear}
                    onChange={(event) =>
                      setForecastYear(Number(event.target.value))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#10213d] outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  >
                    {FORECAST_YEARS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {mlError && mlStates.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle size={18} className="shrink-0" />
              <p>{mlError}</p>
            </div>
          )}

          {/* FORECAST RESULTS */}
          <div className="overflow-hidden rounded-2xl border border-[#dce6f1] bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-gradient-to-r from-[#102d50] to-[#17466c] p-5 text-white sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 p-3 text-cyan-200">
                    <Sparkles size={21} />
                  </div>
                  <div>
                    <h3 className="font-bold">Forecast Results</h3>
                    <p className="mt-1 text-xs text-blue-100">
                      {selectedMLState || "Selected state"} · {forecastYear}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-cyan-100">
                  Linear Regression Model
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {forecastLoading ? (
                <ChartEmpty text="Generating accident forecast..." />
              ) : forecast ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <ForecastCard
                      icon={<Brain size={20} />}
                      label={`Predicted accidents (${forecastYear})`}
                      value={numberFormat(forecast.predicted_accidents)}
                      caption="Experimental model prediction"
                      color="blue"
                    />

                    <ForecastCard
                      icon={<Database size={20} />}
                      label="Actual accidents (2024)"
                      value={numberFormat(forecast.actual_2024_accidents)}
                      caption="Historical reported figure"
                      color="cyan"
                    />

                    <ForecastCard
                      icon={<TrendingUp size={20} />}
                      label="Predicted change"
                      value={`${forecast.predicted_change >= 0 ? "+" : ""}${numberFormat(forecast.predicted_change)}`}
                      caption={`${Number(forecast.predicted_percentage_change).toFixed(2)}% compared with 2024`}
                      color={
                        forecast.predicted_change >= 0 ? "orange" : "green"
                      }
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-[#f5f8fc] p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Forecasting algorithm
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#10213d]">
                        {forecast.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Historical data used
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#10213d]">
                        {forecast.historical_years_used?.join(" – ")}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <ChartEmpty text="Select a state to view its forecast." />
              )}
            </div>
          </div>

          {/* MODEL EVALUATION */}
          <div className="rounded-2xl border border-[#dce6f1] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#f0edff] p-3 text-purple-700">
                <Gauge size={21} />
              </div>
              <div>
                <h3 className="font-bold text-[#10213d]">
                  Model Performance Evaluation
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Historical testing using 2020–2023 training data and 2024
                  test data.
                </p>
              </div>
            </div>

            {!evaluation ? (
              <ChartEmpty text="Loading model evaluation..." />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    label="Mean Absolute Error"
                    value={numberFormat(evaluation.mae)}
                    description="Average absolute prediction error"
                  />
                  <MetricCard
                    label="Root Mean Squared Error"
                    value={numberFormat(evaluation.rmse)}
                    description="Penalizes larger prediction errors"
                  />
                  <MetricCard
                    label="R² Score"
                    value={Number(evaluation.r2).toFixed(4)}
                    description="Coefficient of determination"
                  />
                  <MetricCard
                    label="Baseline MAE"
                    value={numberFormat(evaluation.baseline_mae)}
                    description="Previous-year comparison"
                  />
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <AlertTriangle
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-700"
                  />
                  <div>
                    <p className="text-sm font-bold text-amber-900">
                      Model evaluation observation
                    </p>
                    <p className="mt-1 text-xs leading-6 text-amber-800">
                      {Number(evaluation.mae) >
                      Number(evaluation.baseline_mae)
                        ? `The model's MAE (${numberFormat(evaluation.mae)}) is higher than the previous-year baseline MAE (${numberFormat(evaluation.baseline_mae)}). The current model therefore does not outperform this baseline on the 2024 holdout test.`
                        : `The model's MAE (${numberFormat(evaluation.mae)}) is lower than the previous-year baseline MAE (${numberFormat(evaluation.baseline_mae)}). It outperforms the baseline on the 2024 holdout test.`}
                    </p>
                    <p className="mt-2 text-xs font-bold text-amber-900">
                      Baseline MAE improvement:{" "}
                      {Number(
                        evaluation.mae_improvement_over_baseline
                      ).toFixed(2)}%
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 size={15} className="text-blue-600" />
                  <span>
                    {evaluation.states} states tested ·{" "}
                    {evaluation.training_rows} training records ·{" "}
                    {evaluation.testing_rows} testing records
                  </span>
                </div>
              </>
            )}
          </div>

          <InfoPanel title="Important information about AI forecasts">
            These predictions are experimental state-level statistical
            forecasts based on historical accident trends. They are not
            verified future accident counts, real-time predictions, individual
            road-location risk probabilities, or emergency warnings. Forecasts
            should not be treated as guaranteed outcomes.
          </InfoPanel>
        </section>

        {/* PROJECT DATABASE */}
        <section className="space-y-5 border-t border-[#dce6f1] pt-8">
          <SectionHeading
            icon={<ShieldAlert size={21} />}
            eyebrow="Project database"
            title="RoadGuard AI Recorded Accidents"
            description="Individual accident reports submitted and stored in your RoadGuard AI database."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Activity size={20} />}
              label="Recorded Accidents"
              value={projectStats?.total_accidents}
              loading={loading}
              color="blue"
              caption="Project records"
            />
            <StatCard
              icon={<AlertTriangle size={20} />}
              label="Recorded Deaths"
              value={projectStats?.total_deaths}
              loading={loading}
              color="red"
              caption="Reported fatalities"
            />
            <StatCard
              icon={<ShieldAlert size={20} />}
              label="Recorded Injuries"
              value={projectStats?.total_injuries}
              loading={loading}
              color="orange"
              caption="Reported injuries"
            />
            <StatCard
              icon={<TrendingUp size={20} />}
              label="High Severity Accidents"
              value={projectStats?.high_severity_accidents}
              loading={loading}
              color="purple"
              caption="High severity reports"
            />
          </div>

          <ChartCard
            title="Accidents by Severity"
            subtitle="Distribution of recorded project accidents"
            icon={<ChartNoAxesCombined size={20} />}
            tag="Project data"
          >
            {loading ? (
              <ChartEmpty text="Loading severity information..." />
            ) : severityTotal === 0 ? (
              <ChartEmpty text="No severity records available yet." />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#f5f8fc] p-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Total severity records
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[#10213d]">
                      {numberFormat(severityTotal)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3 text-blue-700 shadow-sm">
                    <Activity size={22} />
                  </div>
                </div>

                {severityItems.map((item) => {
                  const percentage =
                    (item.value / severityTotal) * 100;

                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                          <span className="font-semibold text-slate-700">
                            {item.label}
                          </span>
                        </div>
                        <span className={`font-bold tabular-nums ${item.text}`}>
                          {numberFormat(item.value)} ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ChartCard>
        </section>

        <footer className="border-t border-[#dce6f1] pt-5">
          <p className="text-xs leading-6 text-slate-400">
            MoRTH statistics and RoadGuard AI project records are separate
            datasets. Neither section should be interpreted as a live count
            of all road accidents in India.
          </p>
        </footer>
      </div>
    </div>
  );
}

function HeaderTag({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
      {icon}
      {children}
    </span>
  );
}

function SectionHeading({ icon, eyebrow, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-xl border border-blue-100 bg-white p-3 text-[#1d4e89] shadow-sm">
        {icon}
      </div>
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
          {eyebrow}
        </p>
        <h2 className="text-lg font-extrabold tracking-tight text-[#10213d] sm:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, icon, tag, children }) {
  return (
    <section className="rounded-2xl border border-[#dce6f1] bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <div className="rounded-xl border border-blue-100 bg-[#edf4ff] p-2.5 text-[#1d4e89]">
            {icon}
          </div>
          <div>
            <h3 className="font-bold text-[#10213d]">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>
        {tag && (
          <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600">
            {tag}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

function StatCard({ icon, label, value, color, loading, caption }) {
  const styles = {
    blue: {
      icon: "bg-blue-50 text-blue-700",
      accent: "bg-blue-600",
    },
    red: {
      icon: "bg-red-50 text-red-700",
      accent: "bg-red-500",
    },
    orange: {
      icon: "bg-orange-50 text-orange-700",
      accent: "bg-orange-500",
    },
    purple: {
      icon: "bg-purple-50 text-purple-700",
      accent: "bg-purple-500",
    },
    cyan: {
      icon: "bg-cyan-50 text-cyan-700",
      accent: "bg-cyan-600",
    },
  };

  const style = styles[color] || styles.blue;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#dce6f1] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className={`rounded-xl p-3 ${style.icon}`}>
          {icon}
        </div>
        <ArrowUpRight
          size={17}
          className="text-slate-300 transition group-hover:text-blue-600"
        />
      </div>

      <p className="mt-5 text-2xl font-extrabold tracking-tight text-[#10213d] sm:text-3xl">
        {loading ? "—" : numberFormat(value)}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {caption}
      </p>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${style.accent} opacity-75`} />
    </div>
  );
}

function ForecastCard({ icon, label, value, caption, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    cyan: "bg-cyan-50 text-cyan-700",
    orange: "bg-orange-50 text-orange-700",
    green: "bg-emerald-50 text-emerald-700",
  };

  return (
    <div className="rounded-xl border border-[#e4ebf3] bg-white p-5 transition hover:border-blue-200 hover:shadow-sm">
      <div className={`mb-4 w-fit rounded-xl p-3 ${styles[color] || styles.blue}`}>
        {icon}
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-[#10213d]">
        {value}
      </p>
      <p className="mt-2 text-sm font-semibold text-slate-700">
        {label}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-400">
        {caption}
      </p>
    </div>
  );
}

function MetricCard({ label, value, description }) {
  return (
    <div className="rounded-xl border border-[#e4ebf3] bg-[#f7f9fc] p-4 transition hover:border-blue-200">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#10213d]">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-400">
        {description}
      </p>
    </div>
  );
}

function ChartEmpty({ text }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#f8fafc] px-4 text-center">
      <div className="mb-3 rounded-xl border border-slate-100 bg-white p-3 text-slate-400 shadow-sm">
        <BarChart3 size={22} />
      </div>
      <p className="text-sm font-medium text-slate-500">{text}</p>
    </div>
  );
}

function InfoPanel({ title, children }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
      <div className="rounded-lg bg-white p-2 text-blue-700 shadow-sm">
        <Info size={18} />
      </div>
      <div>
        <p className="text-sm font-bold text-blue-950">{title}</p>
        <p className="mt-1 text-xs leading-6 text-blue-900/80">
          {children}
        </p>
      </div>
    </div>
  );
}
