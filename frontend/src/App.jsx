
import { useState, useEffect, useMemo } from "react";
import {
  getStocks,
  getStockHistory,
  getLearningProgress
} from "./api";
import CandlestickChartView from "./components/CandlestickChart";
import Watchlists from "./components/Watchlists";
import Reports from "./components/Reports";
import PerformanceAnalysis from "./components/PerformanceAnalysis";

import {
  Activity, BarChart3, BookOpen, CandlestickChart,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  FileText, LayoutDashboard, Menu, Moon, Search,
  Settings, Sun, TrendingUp, Wallet, Bookmark,
  GraduationCap, ArrowUpRight, Bell
} from "lucide-react";


import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  ReferenceLine
} from "recharts";

import "./App.css";

import LearningHub from "./components/LearningHub";
import { modules } from "./components/learningModules";
import Lessons from "./components/Lessons";
import Flashcards from "./components/Flashcards";
import Quizzes from "./components/Quizzes";

const chartData = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 48 },
  { day: "Wed", value: 44 },
  { day: "Thu", value: 57 },
  { day: "Fri", value: 53 },
  { day: "Sat", value: 65 },
  { day: "Sun", value: 72 },
];

const navigation = [
  {
    title: "MAIN",
    items: [{ label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "LEARNING",
    items: [
      { label: "Learning Hub", icon: GraduationCap },
      { label: "Lessons", icon: BookOpen },
      { label: "Flashcards", icon: Bookmark },
      { label: "Quizzes", icon: CircleHelp },
    ],
  },
  {
    title: "ANALYSIS",
    items: [
      { label: "Stock Explorer", icon: CandlestickChart },
      { label: "Performance Analysis", icon: TrendingUp },
      { label: "Stock Comparison", icon: BarChart3 },
      { label: "Watchlists", icon: Wallet },
      { label: "Reports", icon: FileText },
    ],
  },
];

function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="brand">
        <div className="brand-icon">
          <Activity size={23} />
        </div>

        {!collapsed && (
          <div>
            <h2>StockPulse</h2>
            <span>LEARN. ANALYSE. GROW.</span>
          </div>
        )}
      </div>

      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
      </button>

      <div className="navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            {!collapsed && (
              <p className="nav-heading">{group.title}</p>
            )}

            {group.items.map(({ label, icon: Icon }) => (
              <button
                key={label}
                title={collapsed ? label : ""}
                className={`nav-item ${
                  active === label ? "active" : ""
                }`}
                onClick={() => setActive(label)}
              >
                <Icon size={19} />
                {!collapsed && <span>{label}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button
          className={`nav-item ${
            active === "Settings" ? "active" : ""
          }`}
          onClick={() => setActive("Settings")}
        >
          <Settings size={19} />
          {!collapsed && <span>Settings</span>}
        </button>

        {!collapsed && (
          <div className="sidebar-note">
            <span className="online-dot" />
            <span>Learning mode enabled</span>
          </div>
        )}
      </div>
    </aside>
  );
}

// Convert the API response into a consistent chart-friendly format.
function normalizeHistory(data) {
  const records = Array.isArray(data)
    ? data
    : data?.history || data?.data || data?.records || [];

  if (!Array.isArray(records)) {
    return [];
  }

  return records
    .map((item) => ({
      date: item.date || item.Date || item.timestamp || "",
      open: Number(item.open ?? item.Open ?? 0),
      high: Number(item.high ?? item.High ?? 0),
      low: Number(item.low ?? item.Low ?? 0),
      close: Number(item.close ?? item.Close ?? 0),
      volume: Number(item.volume ?? item.Volume ?? 0),
    }))
    .filter((item) => item.date && Number.isFinite(item.close));
}

function Dashboard({
  instruments,
  filtered,
  loading,
  error,
  setSelectedInstrument,
  setActive,
  learningProgress,
}) {
  const completedCount = modules.filter((module) =>
    (learningProgress.lesson_completed || []).includes(module.id) &&
    Number(learningProgress.quiz_scores?.[String(module.id)] || 0) >= 80
  ).length;

  const progressPercent = Math.round(
    (completedCount / modules.length) * 100
  );
  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR MARKET LEARNING WORKSPACE</p>
          <h1>
            Welcome to <span>StockPulse.</span>
          </h1>
          <p className="welcome-text">
            Learn market concepts, explore historical data and build your
            analytical skills.
          </p>
        </div>

        <div className="date-chip">
          <Activity size={16} /> Learning & Analysis
        </div>
      </section>

      <section className="section-heading">
        <div>
          <h2>Your Overview</h2>
          <p>Keep track of your learning and market exploration.</p>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Learning Progress</span>
            <div className="stat-icon teal">
              <GraduationCap size={20} />
            </div>
          </div>
          <h2>
            {progressPercent}
            <span className="muted-value">%</span>
          </h2>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="stat-foot">
            {completedCount} of {modules.length} modules completed
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Available Instruments</span>
            <div className="stat-icon blue">
              <BarChart3 size={20} />
            </div>
          </div>
          <h2>{String(instruments.length).padStart(2, "0")}</h2>
          <p className="stat-foot">Historical market datasets</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Learning Modules</span>
            <div className="stat-icon purple">
              <BookOpen size={20} />
            </div>
          </div>
          <h2>10</h2>
          <p className="stat-foot">Structured beginner learning path</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Analysis Tools</span>
            <div className="stat-icon orange">
              <TrendingUp size={20} />
            </div>
          </div>
          <h2>05</h2>
          <p className="stat-foot">Explore, analyse and compare</p>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h3>Market Overview</h3>
              <p>Illustrative dashboard preview</p>
            </div>
            <button className="period-btn">
              7 Days <ChevronDown size={15} />
            </button>
          </div>

          <div className="chart-placeholder">
            <div className="chart-label">
              <span>Sample trend illustration</span>
              <span className="sample-tag">DEMO</span>
            </div>

            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="tealGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#14b8a6"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="100%"
                        stopColor="#14b8a6"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--chart-grid)"
                  />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted)", fontSize: 11 }}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: "var(--panel)",
                      border: "1px solid var(--border)",
                      borderRadius: 9,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#14b8a6"
                    strokeWidth={2.5}
                    fill="url(#tealGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <p className="chart-disclaimer">
              Illustrative data only — actual historical data is available
              in Stock Explorer.
            </p>
          </div>
        </div>

        <div className="panel learning-panel">
          <div className="panel-header">
            <div>
              <h3>Continue Learning</h3>
              <p>Build your market knowledge</p>
            </div>
            <GraduationCap size={21} className="panel-accent" />
          </div>

          <div className="lesson-card">
            <div className="lesson-number">01</div>
            <div className="lesson-info">
              <span>MODULE 01</span>
              <h4>Introduction to the Stock Market</h4>
              <p>Start with the fundamentals.</p>
            </div>
          </div>

          <button
            className="primary-btn full-btn"
            onClick={() => setActive("Learning Hub")}
          >
            Explore Learning Hub <ArrowUpRight size={17} />
          </button>
        </div>
      </section>

      <section className="section-heading instrument-heading">
        <div>
          <h2>Explore Instruments</h2>
          <p>Browse the instruments available in your project.</p>
        </div>
        <span className="count-label">
          {instruments.length} INSTRUMENTS
        </span>
      </section>

      <section className="panel instrument-panel">
        <div className="instrument-table-head">
          <span>INSTRUMENT</span>
          <span>SYMBOL</span>
          <span>ASSET TYPE</span>
          <span>ACTION</span>
        </div>

        {loading && (
          <p className="empty-message">Loading instruments...</p>
        )}

        {error && (
          <p className="empty-message">{error}</p>
        )}

        {!loading &&
          !error &&
          filtered.map((item) => (
            <div className="instrument-row" key={item.symbol}>
              <strong>{item.company}</strong>
              <span className="symbol-text">{item.symbol}</span>
              <span className="asset-tag">{item.asset_type}</span>

              <button
                className="text-btn"
                onClick={() => {
                  setSelectedInstrument(item);
                  setActive("Stock Explorer");
                }}
              >
                Explore <ArrowUpRight size={14} />
              </button>
            </div>
          ))}

        {!loading && !error && filtered.length === 0 && (
          <p className="empty-message">
            No matching instruments found.
          </p>
        )}
      </section>

      <footer className="footer">
        <span>
          StockPulse · Learn the Market. Understand the Data. Analyse with
          Confidence.
        </span>
        <span>Educational use only</span>
      </footer>
    </>
  );
}


function StockExplorer({
  instruments,
  selectedInstrument,
  setSelectedInstrument,
}) {
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [chartType, setChartType] = useState("line");

  const [selectedRange, setSelectedRange] = useState("1Y");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  useEffect(() => {
    if (!selectedInstrument?.symbol) {
      return;
    }

    let isMounted = true;

    const loadHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError("");
        setHistory([]);

        setSelectedRange("1Y");
        setCustomStartDate("");
        setCustomEndDate("");

        const data = await getStockHistory(selectedInstrument.symbol);
        const formattedData = normalizeHistory(data);

        if (isMounted) {
          setHistory(formattedData);

          if (formattedData.length === 0) {
            setHistoryError(
              "No historical records were returned for this instrument."
            );
          }
        }
      } catch {
        if (isMounted) {
          setHistoryError(
            "Unable to load historical data. Check the backend and try again."
          );
        }
      } finally {
        if (isMounted) {
          setHistoryLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [selectedInstrument?.symbol]);

  // Sort records chronologically.
  const sortedHistory = [...history].sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );

  // Latest available date in the selected instrument's dataset.
  const latestHistoryDate =
    sortedHistory.length > 0
      ? String(sortedHistory[sortedHistory.length - 1].date).slice(0, 10)
      : "";

  // Calculate the starting date for preset filters.
  const getPresetStartDate = (months) => {
    if (!latestHistoryDate) return "";

    const date = new Date(`${latestHistoryDate}T00:00:00Z`);
    const originalDay = date.getUTCDate();

    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - months);

    const lastDayOfMonth = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
    ).getUTCDate();

    date.setUTCDate(Math.min(originalDay, lastDayOfMonth));

    return date.toISOString().slice(0, 10);
  };

  const presetMonths = {
    "1M": 1,
    "3M": 3,
    "6M": 6,
    "1Y": 12,
  };

  // Validate custom date selection.
  const customRangeError =
    selectedRange === "CUSTOM" &&
    customStartDate &&
    customEndDate &&
    customStartDate > customEndDate;

  // Filter historical records according to selected period.
  const filteredHistory = sortedHistory.filter((item) => {
    const itemDate = String(item.date).slice(0, 10);

    let startDate = "";
    let endDate = latestHistoryDate;

    if (selectedRange === "CUSTOM") {
      startDate = customStartDate;
      endDate = customEndDate;
    } else if (selectedRange !== "ALL") {
      startDate = getPresetStartDate(presetMonths[selectedRange]);
    }

    if (
      selectedRange === "CUSTOM" &&
      (!startDate || !endDate || customRangeError)
    ) {
      return false;
    }

    return (
      (!startDate || itemDate >= startDate) &&
      (!endDate || itemDate <= endDate)
    );
  });

  const formatPrice = (value) =>
    Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  // Statistics are calculated from filtered records.
  const highestPrice =
    filteredHistory.length > 0
      ? Math.max(...filteredHistory.map((item) => item.high))
      : 0;

  const lowestPrice =
    filteredHistory.length > 0
      ? Math.min(...filteredHistory.map((item) => item.low))
      : 0;

  const latestClose =
    filteredHistory.length > 0
      ? filteredHistory[filteredHistory.length - 1].close
      : 0;

  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">MARKET ANALYSIS</p>
          <h1>
            Stock <span>Explorer.</span>
          </h1>
          <p className="welcome-text">
            Explore historical prices and understand market movements.
          </p>
        </div>
      </section>

      {/* INSTRUMENT SELECTOR */}
      <section
        className="panel"
        style={{ padding: "22px", marginBottom: "22px" }}
      >
        <div className="panel-header">
          <div>
            <h3>Select an Instrument</h3>
            <p>Choose an instrument to view its historical data.</p>
          </div>
        </div>

        <select
          value={selectedInstrument?.symbol || ""}
          onChange={(event) => {
            const selected = instruments.find(
              (item) => item.symbol === event.target.value
            );

            setSelectedInstrument(selected || null);
          }}
          style={{
            width: "100%",
            maxWidth: "500px",
            padding: "12px",
            marginTop: "14px",
            borderRadius: "8px",
            border: "1px solid var(--border)",
            background: "var(--panel)",
            color: "var(--text)",
          }}
        >
          <option value="">Choose an instrument</option>

          {instruments.map((item) => (
            <option key={item.symbol} value={item.symbol}>
              {item.company} ({item.symbol})
            </option>
          ))}
        </select>
      </section>

      {!selectedInstrument && (
        <section className="panel" style={{ padding: "24px" }}>
          <p className="empty-message">
            Select an instrument above to begin exploring its historical
            market data.
          </p>
        </section>
      )}

      {selectedInstrument && (
        <>
          <section className="section-heading">
            <div>
              <h2>{selectedInstrument.company}</h2>
              <p>
                {selectedInstrument.symbol} · {selectedInstrument.asset_type}
              </p>
            </div>

            <span className="count-label">
              {filteredHistory.length} HISTORICAL RECORDS
            </span>
          </section>

          {historyLoading && (
            <section className="panel" style={{ padding: "24px" }}>
              <p className="empty-message">
                Loading historical market data...
              </p>
            </section>
          )}

          {historyError && !historyLoading && (
            <section className="panel" style={{ padding: "24px" }}>
              <p className="empty-message">{historyError}</p>
            </section>
          )}

          {!historyLoading && !historyError && history.length > 0 && (
            <>
              {/* DATE RANGE FILTERS */}
              <section
                className="panel"
                style={{ padding: "22px", marginBottom: "22px" }}
              >
                <div className="panel-header">
                  <div>
                    <h3>Historical Date Range</h3>
                    <p>
                      Select a period to filter historical market data.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "9px",
                    flexWrap: "wrap",
                    marginTop: "16px",
                  }}
                >
                  {["1M", "3M", "6M", "1Y", "ALL"].map((range) => (
                    <button
                      key={range}
                      type="button"
                      className="period-btn"
                      onClick={() => setSelectedRange(range)}
                      style={{
                        background:
                          selectedRange === range
                            ? "rgba(20, 184, 166, 0.16)"
                            : "var(--panel)",
                        color:
                          selectedRange === range
                            ? "#14B8A6"
                            : "var(--text)",
                        border:
                          selectedRange === range
                            ? "1px solid #14B8A6"
                            : "1px solid var(--border)",
                      }}
                    >
                      {range === "ALL" ? "All Data" : range}
                    </button>
                  ))}
                </div>

                {/* CUSTOM DATE RANGE */}
                <div
                  style={{
                    display: "flex",
                    gap: "14px",
                    flexWrap: "wrap",
                    alignItems: "end",
                    marginTop: "22px",
                  }}
                >
                  <div>
                    <label className="stat-foot">Start Date</label>

                    <input
                      type="date"
                      value={customStartDate}
                      max={latestHistoryDate || undefined}
                      onChange={(event) =>
                        setCustomStartDate(event.target.value)
                      }
                      style={{
                        display: "block",
                        padding: "10px",
                        marginTop: "6px",
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        background: "var(--panel)",
                        color: "var(--text)",
                      }}
                    />
                  </div>

                  <div>
                    <label className="stat-foot">End Date</label>

                    <input
                      type="date"
                      value={customEndDate}
                      min={customStartDate || undefined}
                      max={latestHistoryDate || undefined}
                      onChange={(event) =>
                        setCustomEndDate(event.target.value)
                      }
                      style={{
                        display: "block",
                        padding: "10px",
                        marginTop: "6px",
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        background: "var(--panel)",
                        color: "var(--text)",
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    className="period-btn"
                    onClick={() => setSelectedRange("CUSTOM")}
                    disabled={
                      !customStartDate ||
                      !customEndDate ||
                      customStartDate > customEndDate ||
                      customEndDate > latestHistoryDate
                    }
                    style={{
                      background: "#14B8A6",
                      color: "#080B10",
                      border: "1px solid #14B8A6",
                      opacity:
                        !customStartDate ||
                        !customEndDate ||
                        customStartDate > customEndDate ||
                        customEndDate > latestHistoryDate
                          ? 0.5
                          : 1,
                      cursor: "pointer",
                    }}
                  >
                    Apply Custom Range
                  </button>
                </div>

                {customRangeError && (
                  <p
                    className="chart-disclaimer"
                    style={{ color: "#EF4444", marginTop: "12px" }}
                  >
                    Start date cannot be later than end date.
                  </p>
                )}

                <p className="stat-foot" style={{ marginTop: "16px" }}>
                  Showing {filteredHistory.length} of {history.length}{" "}
                  available records.
                </p>
              </section>

              {/* EMPTY FILTER RESULT */}
              {filteredHistory.length === 0 ? (
                <section className="panel" style={{ padding: "24px" }}>
                  <p className="empty-message">
                    No historical records are available for this date range.
                    Please select another period.
                  </p>
                </section>
              ) : (
                <>
                  {/* STATISTICS */}
                  <section className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-top">
                        <span>Latest Close</span>
                        <div className="stat-icon teal">
                          <TrendingUp size={20} />
                        </div>
                      </div>

                      <h2>{formatPrice(latestClose)}</h2>
                      <p className="stat-foot">
                        Latest available closing price in selected period
                      </p>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span>Highest Price</span>
                        <div className="stat-icon blue">
                          <BarChart3 size={20} />
                        </div>
                      </div>

                      <h2>{formatPrice(highestPrice)}</h2>
                      <p className="stat-foot">
                        Highest recorded value in selected period
                      </p>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span>Lowest Price</span>
                        <div className="stat-icon purple">
                          <TrendingUp size={20} />
                        </div>
                      </div>

                      <h2>{formatPrice(lowestPrice)}</h2>
                      <p className="stat-foot">
                        Lowest recorded value in selected period
                      </p>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span>Data Points</span>
                        <div className="stat-icon orange">
                          <Activity size={20} />
                        </div>
                      </div>

                      <h2>{filteredHistory.length}</h2>
                      <p className="stat-foot">
                        Historical daily records
                      </p>
                    </div>
                  </section>

                  {/* CHART */}
                  <section
                    className="panel chart-panel"
                    style={{ marginBottom: "22px" }}
                  >
                    <div
                      className="panel-header"
                      style={{
                        flexWrap: "wrap",
                        gap: "14px",
                      }}
                    >
                      <div>
                        <h3>
                          {chartType === "line"
                            ? "Historical Closing Prices"
                            : "Historical Candlestick Chart"}
                        </h3>

                        <p>
                          {selectedInstrument.company} · Historical data
                        </p>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setChartType("line")}
                          className="period-btn"
                          style={{
                            background:
                              chartType === "line"
                                ? "rgba(20, 184, 166, 0.16)"
                                : "var(--panel)",
                            color:
                              chartType === "line"
                                ? "#14B8A6"
                                : "var(--text)",
                            border:
                              chartType === "line"
                                ? "1px solid #14B8A6"
                                : "1px solid var(--border)",
                          }}
                        >
                          <Activity size={15} />
                          Line Chart
                        </button>

                        <button
                          type="button"
                          onClick={() => setChartType("candlestick")}
                          className="period-btn"
                          style={{
                            background:
                              chartType === "candlestick"
                                ? "rgba(20, 184, 166, 0.16)"
                                : "var(--panel)",
                            color:
                              chartType === "candlestick"
                                ? "#14B8A6"
                                : "var(--text)",
                            border:
                              chartType === "candlestick"
                                ? "1px solid #14B8A6"
                                : "1px solid var(--border)",
                          }}
                        >
                          <CandlestickChart size={15} />
                          Candlestick
                        </button>
                      </div>
                    </div>

                    <div
                      className="chart-area"
                      style={{
                        height: chartType === "line" ? "320px" : "360px",
                        minHeight:
                          chartType === "candlestick" ? "360px" : "320px",
                      }}
                    >
                      {chartType === "line" ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={filteredHistory}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                              stroke="var(--chart-grid)"
                            />

                            <XAxis
                              dataKey="date"
                              tickLine={false}
                              axisLine={false}
                              tick={{
                                fill: "var(--muted)",
                                fontSize: 10,
                              }}
                              minTickGap={35}
                            />

                            <YAxis
                              domain={["auto", "auto"]}
                              tick={{
                                fill: "var(--muted)",
                                fontSize: 11,
                              }}
                              tickLine={false}
                              axisLine={false}
                            />

                            <Tooltip
                              formatter={(value) => formatPrice(value)}
                              contentStyle={{
                                background: "var(--panel)",
                                border: "1px solid var(--border)",
                                borderRadius: 9,
                              }}
                            />

                            <Line
                              type="monotone"
                              dataKey="close"
                              name="Closing Price"
                              stroke="#14B8A6"
                              strokeWidth={2}
                              dot={false}
                              activeDot={{ r: 5 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <CandlestickChartView data={filteredHistory} />
                      )}
                    </div>

                    <p
                      className="chart-disclaimer"
                      style={{ marginTop: "12px" }}
                    >
                      {chartType === "line"
                        ? "Line chart displays the historical closing price."
                        : "Green candles indicate a higher closing price than opening price. Red candles indicate a lower closing price."}
                    </p>
                  </section>

                  {/* HISTORICAL DATA TABLE */}
                  <section className="section-heading">
                    <div>
                      <h2>Historical Data</h2>
                      <p>
                        Open, high, low, close and volume records.
                      </p>
                    </div>
                  </section>

                  <section className="panel instrument-panel stock-explorer-table-panel">
                    <div className="stock-explorer-table-scroll">
                      <div className="stock-explorer-table-inner">
                        <div className="instrument-table-head">
                          <span>DATE</span>
                          <span>OPEN</span>
                          <span>HIGH</span>
                          <span>LOW</span>
                          <span>CLOSE</span>
                          <span>VOLUME</span>
                        </div>

                        {filteredHistory
                          .slice(-30)
                          .reverse()
                          .map((item, index) => (
                            <div
                              className="instrument-row"
                              key={`${item.date}-${index}`}
                            >
                              <span>
                                {String(item.date).slice(0, 10)}
                              </span>

                              <span>{formatPrice(item.open)}</span>
                              <span>{formatPrice(item.high)}</span>
                              <span>{formatPrice(item.low)}</span>
                              <strong>{formatPrice(item.close)}</strong>

                              <span>
                                {Number(item.volume || 0).toLocaleString("en-IN")}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </section>

                  <p
                    className="chart-disclaimer"
                    style={{ marginTop: "16px" }}
                  >
                    Historical data is for educational and analytical purposes
                    only. It is not live market data or investment advice.
                  </p>
                </>
              )}
            </>
          )}
        </>
      )}

      <footer className="footer">
        <span>StockPulse · Historical Market Analysis</span>
        <span>Educational use only</span>
      </footer>
    </>
  );
}

function getComparisonStartDate(latestDate, range) {
  if (range === "ALL") return "";

  const months = {
    "1M": 1,
    "3M": 3,
    "6M": 6,
    "1Y": 12,
  }[range];

  if (!latestDate || !months) return "";

  const date = new Date(`${latestDate}T00:00:00Z`);
  const originalDay = date.getUTCDate();

  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);

  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
  ).getUTCDate();

  date.setUTCDate(Math.min(originalDay, lastDay));

  return date.toISOString().slice(0, 10);
}

function StockComparison({ instruments }) {
  const [selectedSymbols, setSelectedSymbols] = useState([]);
  const [selectedRange, setSelectedRange] = useState("1Y");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [histories, setHistories] = useState([]);

  const ranges = ["1M", "3M", "6M", "1Y", "ALL"];

  const formatPrice = (value) =>
    Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  const toggleInstrument = (symbol) => {
    setSelectedSymbols((previous) => {
      if (previous.includes(symbol)) {
        return previous.filter((item) => item !== symbol);
      }

      if (previous.length >= 5) {
        return previous;
      }

      return [...previous, symbol];
    });
  };

  useEffect(() => {
    let isMounted = true;

    const loadComparison = async () => {
      if (selectedSymbols.length === 0) {
        setHistories([]);
        setError("");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const results = await Promise.all(
          selectedSymbols.map(async (symbol) => {
            const response = await getStockHistory(symbol);
            const history = normalizeHistory(response);

            const instrument = instruments.find(
              (item) => item.symbol === symbol
            );

            return {
              symbol,
              company: instrument?.company || symbol,
              history: history.sort((a, b) =>
                String(a.date).localeCompare(String(b.date))
              ),
            };
          })
        );

        if (isMounted) {
          setHistories(results);
        }
      } catch {
        if (isMounted) {
          setHistories([]);
          setError(
            "Unable to load comparison data. Please check the backend and try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadComparison();

    return () => {
      isMounted = false;
    };
  }, [selectedSymbols, instruments]);

  const comparisonData = useMemo(() => {
    if (histories.length === 0) {
      return [];
    }

    const latestDates = histories
      .filter((item) => item.history.length > 0)
      .map((item) =>
        String(item.history[item.history.length - 1].date).slice(0, 10)
      );

    if (latestDates.length === 0) {
      return [];
    }

    const commonLatestDate = latestDates.reduce((a, b) =>
      a < b ? a : b
    );

    const startDate = getComparisonStartDate(commonLatestDate, selectedRange);

    return histories.map((instrument) => {
      const filteredHistory = instrument.history.filter((item) => {
        const date = String(item.date).slice(0, 10);

        return (
          date <= commonLatestDate &&
          (!startDate || date >= startDate)
        );
      });

      const firstClose = filteredHistory[0]?.close || 0;
      const lastClose =
        filteredHistory[filteredHistory.length - 1]?.close || 0;

      const percentageReturn =
        firstClose > 0
          ? ((lastClose - firstClose) / firstClose) * 100
          : 0;

      return {
        ...instrument,
        filteredHistory,
        firstClose,
        lastClose,
        percentageReturn,
      };
    });
  }, [histories, selectedRange]);

  // Use percentage changes to make instruments with different
  // currencies and price units easier to compare.
  const lineChartData = (() => {
    const dateMap = new Map();

    comparisonData.forEach((instrument) => {
      if (instrument.firstClose <= 0) return;

      instrument.filteredHistory.forEach((item) => {
        const date = String(item.date).slice(0, 10);

        if (!dateMap.has(date)) {
          dateMap.set(date, { date });
        }

        dateMap.get(date)[instrument.symbol] =
          ((item.close - instrument.firstClose) /
            instrument.firstClose) *
          100;
      });
    });

    return Array.from(dateMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  })();

  const performanceData = comparisonData.map((item) => ({
    name: item.symbol,
    company: item.company,
    return: Number(item.percentageReturn.toFixed(2)),
  }));

  const rankedInstruments = [...comparisonData].sort(
    (a, b) => b.percentageReturn - a.percentageReturn
  );

  const bestPerformer =
    rankedInstruments.length > 0 ? rankedInstruments[0] : null;

  const worstPerformer =
    rankedInstruments.length > 0
      ? rankedInstruments[rankedInstruments.length - 1]
      : null;

  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">MARKET ANALYSIS</p>
          <h1>
            Stock <span>Comparison.</span>
          </h1>
          <p className="welcome-text">
            Compare historical market performance across multiple
            instruments.
          </p>
        </div>
      </section>

      {/* INSTRUMENT SELECTION */}
      <section
        className="panel"
        style={{ padding: "22px", marginBottom: "22px" }}
      >
        <div className="panel-header">
          <div>
            <h3>Select Instruments</h3>
            <p>
              Choose up to five instruments to compare.
              ({selectedSymbols.length}/5 selected)
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
            marginTop: "18px",
          }}
        >
          {instruments.map((item) => {
            const isSelected = selectedSymbols.includes(item.symbol);
            const isDisabled =
              !isSelected && selectedSymbols.length >= 5;

            return (
              <label
                key={item.symbol}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "11px",
                  padding: "13px",
                  borderRadius: "9px",
                  border: isSelected
                    ? "1px solid #14B8A6"
                    : "1px solid var(--border)",
                  background: isSelected
                    ? "rgba(20, 184, 166, 0.10)"
                    : "var(--panel)",
                  cursor: isDisabled ? "not-allowed" : "pointer",
                  opacity: isDisabled ? 0.45 : 1,
                }}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => toggleInstrument(item.symbol)}
                  style={{ accentColor: "#14B8A6" }}
                />

                <span>
                  <strong style={{ display: "block", fontSize: "13px" }}>
                    {item.company}
                  </strong>
                  <span className="stat-foot">{item.symbol}</span>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* DATE RANGE */}
      <section
        className="panel"
        style={{ padding: "22px", marginBottom: "22px" }}
      >
        <div className="panel-header">
          <div>
            <h3>Comparison Period</h3>
            <p>Choose the historical period for comparison.</p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "9px",
            flexWrap: "wrap",
            marginTop: "16px",
          }}
        >
          {ranges.map((range) => (
            <button
              key={range}
              type="button"
              className="period-btn"
              onClick={() => setSelectedRange(range)}
              style={{
                background:
                  selectedRange === range
                    ? "rgba(20, 184, 166, 0.16)"
                    : "var(--panel)",
                color:
                  selectedRange === range ? "#14B8A6" : "var(--text)",
                border:
                  selectedRange === range
                    ? "1px solid #14B8A6"
                    : "1px solid var(--border)",
              }}
            >
              {range === "ALL" ? "All Data" : range}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <section className="panel" style={{ padding: "24px" }}>
          <p className="empty-message">
            Loading historical comparison data...
          </p>
        </section>
      )}

      {error && !loading && (
        <section className="panel" style={{ padding: "24px" }}>
          <p className="empty-message">{error}</p>
        </section>
      )}

      {!loading && !error && selectedSymbols.length === 0 && (
        <section className="panel" style={{ padding: "24px" }}>
          <p className="empty-message">
            Select at least one instrument above to begin comparing
            historical performance.
          </p>
        </section>
      )}

      {!loading && !error && selectedSymbols.length > 0 &&
        comparisonData.length > 0 && (
          <>
            {/* PERFORMANCE SUMMARY */}
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Selected Instruments</span>
                  <div className="stat-icon teal">
                    <BarChart3 size={20} />
                  </div>
                </div>
                <h2>{comparisonData.length}</h2>
                <p className="stat-foot">Instruments being compared</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Best Performer</span>
                  <div className="stat-icon blue">
                    <TrendingUp size={20} />
                  </div>
                </div>
                <h2 style={{ fontSize: "20px" }}>
                  {bestPerformer?.symbol || "—"}
                </h2>
                <p className="stat-foot">
                  {bestPerformer
                    ? `${bestPerformer.percentageReturn.toFixed(2)}% return`
                    : "No data"}
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Weakest Performer</span>
                  <div className="stat-icon purple">
                    <Activity size={20} />
                  </div>
                </div>
                <h2 style={{ fontSize: "20px" }}>
                  {worstPerformer?.symbol || "—"}
                </h2>
                <p className="stat-foot">
                  {worstPerformer
                    ? `${worstPerformer.percentageReturn.toFixed(2)}% return`
                    : "No data"}
                </p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Comparison Period</span>
                  <div className="stat-icon orange">
                    <Activity size={20} />
                  </div>
                </div>
                <h2>{selectedRange}</h2>
                <p className="stat-foot">Selected historical period</p>
              </div>
            </section>

            {/* NORMALIZED PERFORMANCE LINE CHART */}
            <section
              className="panel chart-panel"
              style={{ marginBottom: "22px" }}
            >
              <div className="panel-header">
                <div>
                  <h3>Relative Price Performance</h3>
                  <p>
                    Percentage change from each instrument's first
                    available closing price in the selected period.
                  </p>
                </div>
              </div>

              <div className="chart-area" style={{ height: "360px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--chart-grid)"
                    />

                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--muted)", fontSize: 10 }}
                      minTickGap={35}
                    />

                    <YAxis
                      tickFormatter={(value) => `${value}%`}
                      tick={{ fill: "var(--muted)", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip
                      formatter={(value, name) => [
                        `${Number(value).toFixed(2)}%`,
                        name,
                      ]}
                      contentStyle={{
                        background: "var(--panel)",
                        border: "1px solid var(--border)",
                        borderRadius: 9,
                      }}
                    />

                    <Legend />
                    <ReferenceLine y={0} stroke="var(--muted)" />

                    {comparisonData.map((item, index) => (
                      <Line
                        key={item.symbol}
                        type="monotone"
                        dataKey={item.symbol}
                        name={item.symbol}
                        stroke={[
                          "#14B8A6",
                          "#3B82F6",
                          "#A78BFA",
                          "#F59E0B",
                          "#EF4444",
                        ][index % 5]}
                        strokeWidth={2}
                        dot={false}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <p className="chart-disclaimer">
                Values are normalized percentage changes, not actual
                instrument prices. Each instrument uses its own first
                available closing price as its baseline.
              </p>
            </section>


            {/* RETURN BAR CHART */}
            <section
              className="panel chart-panel"
              style={{ marginBottom: "22px" }}
            >
              <div className="panel-header">
                <div>
                  <h3>Percentage Return Comparison</h3>
                  <p>
                    Compare the historical percentage returns of selected instruments.
                  </p>
                </div>
              </div>

              <div
                className="chart-area"
                style={{
                  height: `${Math.max(260, performanceData.length * 65)}px`,
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={performanceData}
                    layout="vertical"
                    margin={{
                      top: 15,
                      right: 35,
                      bottom: 10,
                      left: 15,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="var(--chart-grid)"
                    />

                    <XAxis
                      type="number"
                      domain={[
                        (min) => Math.min(0, min),
                        (max) => Math.max(0, max),
                      ]}
                      tickFormatter={(value) => `${value}%`}
                      tick={{
                        fill: "var(--muted)",
                        fontSize: 11,
                      }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={115}
                      tick={{
                        fill: "var(--muted)",
                        fontSize: 11,
                      }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={false}
                      formatter={(value) => [
                        `${Number(value).toFixed(2)}%`,
                        "Percentage Return",
                      ]}
                      contentStyle={{
                        background: "var(--panel)",
                        border: "1px solid var(--border)",
                        borderRadius: 9,
                      }}
                    />

                    <ReferenceLine
                      x={0}
                      stroke="var(--muted)"
                      strokeWidth={1.5}
                    />

                    <Bar
                      dataKey="return"
                      name="Percentage Return"
                      fill="#14B8A6"
                      barSize={28}
                      radius={5}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <p className="chart-disclaimer">
                The zero line represents no change in price. Bars extending
                left indicate negative returns, while bars extending right
                indicate positive returns.
              </p>
            </section>


            {/* COMPARISON TABLE */}
            <section className="section-heading">
              <div>
                <h2>Comparison Summary</h2>
                <p>Review the historical performance of each instrument.</p>
              </div>
            </section>

            <section className="panel instrument-panel">
              <div
                className="instrument-table-head"
                style={{
                  gridTemplateColumns: "1.5fr repeat(3, 1fr)",
                }}
              >
                <span>INSTRUMENT</span>
                <span>START PRICE</span>
                <span>LATEST PRICE</span>
                <span>RETURN</span>
              </div>

              {rankedInstruments.map((item) => (
                <div
                  className="instrument-row"
                  key={item.symbol}
                  style={{
                    gridTemplateColumns: "1.5fr repeat(3, 1fr)",
                  }}
                >
                  <span>
                    <strong>{item.company}</strong>
                    <br />
                    <span className="stat-foot">{item.symbol}</span>
                  </span>

                  <span>{formatPrice(item.firstClose)}</span>
                  <span>{formatPrice(item.lastClose)}</span>

                  <strong
                    style={{
                      color:
                        item.percentageReturn >= 0
                          ? "#14B8A6"
                          : "#EF4444",
                    }}
                  >
                    {item.percentageReturn >= 0 ? "+" : ""}
                    {item.percentageReturn.toFixed(2)}%
                  </strong>
                </div>
              ))}
            </section>

            <p className="chart-disclaimer" style={{ marginTop: "16px" }}>
              Historical performance does not guarantee future results.
              Instruments may use different currencies and price units.
              This comparison is for educational purposes only.
            </p>
          </>
        )}

      {!loading && !error && selectedSymbols.length > 0 &&
        comparisonData.length === 0 && (
          <section className="panel" style={{ padding: "24px" }}>
            <p className="empty-message">
              No usable historical data is available for the selected
              instruments and period.
            </p>
          </section>
        )}

      <footer className="footer">
        <span>StockPulse · Historical Performance Comparison</span>
        <span>Educational use only</span>
      </footer>
    </>
  );
}


function App() {
  const [active, setActive] = useState("Dashboard");

  const [learningProgress, setLearningProgress] = useState({
    lesson_completed: [],
    quiz_scores: {},
    flashcards: {}
  });

  const [selectedInstrument, setSelectedInstrument] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(true);
  const [search, setSearch] = useState("");
  const [searchError, setSearchError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [instruments, setInstruments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load and listen for learning progress updates.
  useEffect(() => {
    const loadLearningProgress = () => {
      getLearningProgress()
        .then((data) => {
          setLearningProgress(data);
        })
        .catch((error) => {
          console.error("Unable to load learning progress:", error);
        });
    };

    loadLearningProgress();

    window.addEventListener(
      "learningProgressUpdated",
      loadLearningProgress
    );

    return () => {
      window.removeEventListener(
        "learningProgressUpdated",
        loadLearningProgress
      );
    };
  }, []);

  // Load available instruments from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadStocks = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getStocks();

        if (isMounted) {
          setInstruments(data);
        }
      } catch {
        if (isMounted) {
          setError(
            "Unable to load instruments. Please check whether the backend is running."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadStocks();

    return () => {
      isMounted = false;
    };
  }, []);

  // Search instruments.
  const filtered = instruments.filter((item) =>
    `${item.company} ${item.symbol}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleSearchSubmit = () => {
  const query = search.trim().toLowerCase();

  if (!query) return;

  const match =
    instruments.find(
      (item) =>
        item.company.toLowerCase() === query ||
        item.symbol.toLowerCase() === query
    ) ||
    instruments.find(
      (item) =>
        item.company.toLowerCase().includes(query) ||
        item.symbol.toLowerCase().includes(query)
    );

  if (!match) {
    setSearchError("No matching instrument found.");
    return;
  }

  setSearchError("");
  setSelectedInstrument(match);
  changePage("Stock Explorer");
};

  // Handle page navigation.
  const changePage = (page) => {
    setActive(page);
    setMobileMenu(false);
  };

  return (
    <div className={`app ${dark ? "dark" : "light"}`}>

      {/* MOBILE MENU OVERLAY */}
      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        >
          <div onClick={(event) => event.stopPropagation()}>
            <Sidebar
              active={active}
              setActive={changePage}
              collapsed={false}
              setCollapsed={() => setMobileMenu(false)}
            />
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <Sidebar
        active={active}
        setActive={changePage}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="breadcrumb">
                Workspace / {active}
              </p>

              <h3>{active}</h3>
            </div>

          </div>

          <div className="topbar-actions">

            {/* SEARCH */}
            <div className="search-box">
              <Search size={17} />

              <input
                placeholder="Search instruments..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearchSubmit();
                  }
                }}
              />

              <span className="shortcut">/</span>
            </div>

            {searchError && (
              <span style={{ color: "#EF4444", fontSize: "12px" }}>
                {searchError}
              </span>
            )}

            {/* NOTIFICATIONS */}
            <button
              className="icon-btn"
              title="Notifications"
            >
              <Bell size={19} />
            </button>

            {/* THEME TOGGLE */}
            <button
              className="icon-btn"
              onClick={() => setDark(!dark)}
              title="Toggle theme"
            >
              {dark ? (
                <Sun size={19} />
              ) : (
                <Moon size={19} />
              )}
            </button>

            <div className="avatar">SP</div>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="page-content">

          {/* 1. DASHBOARD */}
          {active === "Dashboard" && (
            <Dashboard
              instruments={instruments}
              filtered={filtered}
              loading={loading}
              error={error}
              setSelectedInstrument={setSelectedInstrument}
              setActive={changePage}
              learningProgress={learningProgress}
            />
          )}

          {/* 2. STOCK EXPLORER */}
          {active === "Stock Explorer" && (
            <StockExplorer
              instruments={instruments}
              selectedInstrument={selectedInstrument}
              setSelectedInstrument={setSelectedInstrument}
            />
          )}

          {/* 3. STOCK COMPARISON */}
          {active === "Stock Comparison" && (
            <StockComparison
              instruments={instruments}
            />
          )}

          {/* 4. WATCHLISTS */}
          {active === "Watchlists" && (
            <Watchlists />
          )}

          {/* 5. REPORTS */}
          {active === "Reports" && (
            <Reports instruments={instruments} />
          )}

          {/* 6. PERFORMANCE ANALYSIS */}
          {active === "Performance Analysis" && (
            <PerformanceAnalysis instruments={instruments} />
          )}

          {/* 7. LEARNING HUB */}
          {active === "Learning Hub" && (
            <LearningHub
              progress={learningProgress}
              setActive={changePage}
            />
          )}

          {/* 8. LESSONS */}
          {active === "Lessons" && (
            <Lessons
              progress={learningProgress}
              setActive={changePage}
            />
          )}

          {/* 9. FLASHCARDS */}
          {active === "Flashcards" && (
            <Flashcards
              progress={learningProgress}
              setActive={changePage}
            />
          )}

          {/* 10. QUIZZES */}
          {active === "Quizzes" && (
            <Quizzes
              progress={learningProgress}
              setActive={changePage}
            />
          )}

          {/* 11. SETTINGS */}
          {active === "Settings" && (
            <section className="panel" style={{ padding: "25px" }}>
              <h2>Settings</h2>

              <p className="welcome-text">
                Customize your StockPulse workspace.
              </p>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "25px",
                gap: "15px"
              }}>
                <div>
                  <h3>Appearance</h3>

                  <p className="stat-foot">
                    Switch between dark and light themes.
                  </p>
                </div>

                <button
                  className="primary-btn"
                  onClick={() => setDark(!dark)}
                >
                  {dark ? "Switch to Light" : "Switch to Dark"}
                </button>
              </div>

              <button
                className="primary-btn"
                onClick={() => changePage("Dashboard")}
                style={{ marginTop: "25px" }}
              >
                Back to Dashboard
              </button>
            </section>
          )}

          {/* REMAINING SECTIONS */}
          {![
            "Dashboard",
            "Stock Explorer",
            "Stock Comparison",
            "Watchlists",
            "Reports",
            "Performance Analysis",
            "Learning Hub",
            "Lessons",
            "Flashcards",
            "Quizzes",
            "Settings"
          ].includes(active) && (

            <section className="welcome-section">

              <div>
                <p className="eyebrow">
                  STOCKPULSE WORKSPACE
                </p>

                <h1>
                  {active} <span>Coming Soon.</span>
                </h1>

                <p className="welcome-text">
                  This section will be connected as we build
                  the remaining StockPulse features.
                </p>

                <button
                  className="primary-btn"
                  onClick={() => changePage("Dashboard")}
                  style={{ marginTop: "20px" }}
                >
                  Back to Dashboard
                  <ArrowUpRight size={17} />
                </button>
              </div>

            </section>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;