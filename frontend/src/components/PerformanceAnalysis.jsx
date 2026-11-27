
import { useEffect, useState } from "react";
import api from "../api";
import CandlestickChartView from "./CandlestickChart";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Theme-aware panel styling.
const panelStyle = {
  background: "var(--panel)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
  padding: "22px",
  marginBottom: "22px",
};

// Theme-aware button styling.
const buttonStyle = (active) => ({
  padding: "9px 17px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: active ? "#14B8A6" : "var(--panel-hover)",
  color: active ? "#061016" : "var(--text)",
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "13px",
});

// Subtract calendar months while handling month-end dates correctly.
const subtractMonths = (date, months) => {
  const result = new Date(date);
  const originalDay = result.getUTCDate();

  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - months);

  const lastDay = new Date(
    Date.UTC(
      result.getUTCFullYear(),
      result.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  result.setUTCDate(Math.min(originalDay, lastDay));

  return result;
};

function PerformanceAnalysis({ instruments = [] }) {
  const [symbol, setSymbol] = useState("RELIANCE.NS");
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [range, setRange] = useState("1Y");
  const [chartType, setChartType] = useState("line");

  // Theme-aware shared styles.
  const mutedText = {
    color: "var(--muted)",
  };

  const selectStyle = {
    width: "100%",
    maxWidth: "320px",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
    outline: "none",
  };

  const metricCardStyle = {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "20px",
    minHeight: "95px",
    minWidth: 0,
  };

  const learningCardStyle = {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "16px",
  };

  // Use the first available instrument when the current selection is unavailable.
  const selectedSymbol = instruments.some((item) => item.symbol === symbol)
    ? symbol
    : instruments[0]?.symbol || "";

  // Fetch historical data for the selected instrument.
  useEffect(() => {
    let isActive = true;

    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError("");
        setHistory([]);

        const response = await api.get(
          `/stocks/${encodeURIComponent(selectedSymbol)}/history`
        );

        const historyData = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.history)
          ? response.data.history
          : [];

        if (isActive) {
          setHistory(historyData);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.response?.data?.detail ||
              "Unable to load performance analysis. Please try again."
          );

          setHistory([]);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    if (selectedSymbol) {
      fetchAnalysis();
    }

    return () => {
      isActive = false;
    };
  }, [selectedSymbol]);

  // Normalize and sort historical records.
  const sortedHistory = history
    .map((item) => {
      const date = String(item.date || "").slice(0, 10);

      return {
        date,
        timestamp: Date.parse(`${date}T00:00:00Z`),
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
        volume: Number(item.volume || 0),
      };
    })
    .filter(
      (item) =>
        Number.isFinite(item.timestamp) &&
        Number.isFinite(item.open) &&
        Number.isFinite(item.high) &&
        Number.isFinite(item.low) &&
        Number.isFinite(item.close)
    )
    .sort((a, b) => a.timestamp - b.timestamp);

  // Use the latest available historical date as the reference date.
  const latestDate =
    sortedHistory.length > 0
      ? new Date(sortedHistory[sortedHistory.length - 1].timestamp)
      : null;

  // Calculate the selected calendar-date range.
  let cutoffDate = null;

  if (latestDate && range !== "ALL") {
    const months = {
      "1M": 1,
      "3M": 3,
      "6M": 6,
      "1Y": 12,
    }[range];

    if (months) {
      cutoffDate = subtractMonths(latestDate, months);
    }
  }

  // All analysis uses the same filtered historical dataset.
  const filteredHistory = sortedHistory.filter(
    (item) =>
      !cutoffDate || item.timestamp >= cutoffDate.getTime()
  );

  const chartData = filteredHistory.map((item) => ({
    date: item.date,
    price: item.close,
    open: item.open,
    high: item.high,
    low: item.low,
    close: item.close,
    volume: item.volume,
  }));

  // Calculate metrics from the selected date range.
  const startingPrice =
    filteredHistory.length > 0
      ? filteredHistory[0].close
      : null;

  const endingPrice =
    filteredHistory.length > 0
      ? filteredHistory[filteredHistory.length - 1].close
      : null;

  const highestPrice =
    filteredHistory.length > 0
      ? Math.max(...filteredHistory.map((item) => item.high))
      : null;

  const lowestPrice =
    filteredHistory.length > 0
      ? Math.min(...filteredHistory.map((item) => item.low))
      : null;

  const averagePrice =
    filteredHistory.length > 0
      ? filteredHistory.reduce(
          (total, item) => total + item.close,
          0
        ) / filteredHistory.length
      : null;

  const priceChange =
    startingPrice !== null && endingPrice !== null
      ? endingPrice - startingPrice
      : null;

  const percentageReturn =
    startingPrice !== null &&
    endingPrice !== null &&
    startingPrice !== 0
      ? (priceChange / startingPrice) * 100
      : null;

  const priceRange =
    highestPrice !== null && lowestPrice !== null
      ? highestPrice - lowestPrice
      : null;

  // Simple trend classification.
  const trendLabel =
    priceChange === null
      ? "Unavailable"
      : priceChange > 0
      ? "Uptrend"
      : priceChange < 0
      ? "Downtrend"
      : "Sideways";

  const trendColor =
    trendLabel === "Uptrend"
      ? "#14B8A6"
      : trendLabel === "Downtrend"
      ? "#EF4444"
      : "#EAB308";

  const metrics = [
    {
      label: "Starting Price",
      value: startingPrice,
    },
    {
      label: "Ending Price",
      value: endingPrice,
    },
    {
      label: "Highest Price",
      value: highestPrice,
    },
    {
      label: "Lowest Price",
      value: lowestPrice,
    },
    {
      label: "Average Price",
      value: averagePrice,
    },
    {
      label: "Price Change",
      value: priceChange,
      color:
        priceChange === null
          ? "var(--text)"
          : priceChange >= 0
          ? "#14B8A6"
          : "#EF4444",
    },
  ];

  const formatPrice = (value) => {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(Number(value))
    ) {
      return "—";
    }

    return Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPercentage = (value) => {
    if (value === null || !Number.isFinite(value)) {
      return "—";
    }

    return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  };

  const hasAnalysisData = filteredHistory.length > 0;

  return (
    <div className="page-content" style={{ color: "var(--text)" }}>

      {/* PAGE HEADER */}
      <div
        className="page-header"
        style={{ marginBottom: "25px" }}
      >
        <div>
          <h1 style={{ fontSize: "27px", marginBottom: "7px" }}>
            Performance Analysis
          </h1>

          <p style={{ ...mutedText, margin: 0 }}>
            Understand historical price performance and market trends.
          </p>
        </div>
      </div>

      {/* INSTRUMENT SELECTOR */}
      <div style={panelStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 6px" }}>
              Select Instrument
            </h3>

            <p
              style={{
                ...mutedText,
                margin: 0,
                fontSize: "13px",
              }}
            >
              Choose a stock or market instrument to analyse.
            </p>
          </div>

          <select
            value={selectedSymbol}
            onChange={(e) => setSymbol(e.target.value)}
            disabled={instruments.length === 0}
            style={selectStyle}
          >
            {instruments.length === 0 ? (
              <option value="">No instruments available</option>
            ) : (
              instruments.map((item) => (
                <option key={item.symbol} value={item.symbol}>
                  {item.company || item.name || item.symbol} ({item.symbol})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* LOADING AND ERROR */}
      {loading && (
        <div style={panelStyle}>
          <p style={{ color: "#14B8A6", margin: 0 }}>
            Loading performance analysis...
          </p>
        </div>
      )}

      {error && (
        <div
          style={{
            ...panelStyle,
            borderColor: "#EF4444",
            color: "#EF4444",
          }}
          role="alert"
        >
          {error}
        </div>
      )}

      {/* EMPTY DATA MESSAGE */}
      {!loading && !error && history.length === 0 && (
        <div style={panelStyle}>
          <p style={{ ...mutedText, margin: 0 }}>
            No historical data available for this instrument.
          </p>
        </div>
      )}

      {/* SELECTED RANGE HAS NO DATA */}
      {!loading && !error && history.length > 0 && !hasAnalysisData && (
        <div style={panelStyle}>
          <p style={{ ...mutedText, margin: 0 }}>
            No historical data available for the selected date range.
          </p>
        </div>
      )}

      {/* MAIN ANALYSIS */}
      {!loading && !error && hasAnalysisData && (
        <>
          {/* HISTORICAL CHART */}
          <div style={panelStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "15px",
                marginBottom: "20px",
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 6px", fontSize: "19px" }}>
                  Historical Performance
                </h2>

                <p
                  style={{
                    ...mutedText,
                    margin: 0,
                    fontSize: "13px",
                  }}
                >
                  Historical price movement for {selectedSymbol}
                </p>
              </div>

              <span
                style={{
                  background: "var(--panel-hover)",
                  color: "#14B8A6",
                  border: "1px solid var(--border)",
                  padding: "7px 12px",
                  borderRadius: "7px",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                {chartType === "line" ? "LINE CHART" : "CANDLESTICK"}
              </span>
            </div>

            {/* DATE RANGE BUTTONS */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                marginBottom: "18px",
              }}
            >
              {["1M", "3M", "6M", "1Y", "ALL"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  style={buttonStyle(range === item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* CHART TYPE SWITCH */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                marginBottom: "20px",
              }}
            >
              <button
                type="button"
                onClick={() => setChartType("line")}
                style={buttonStyle(chartType === "line")}
              >
                Line Chart
              </button>

              <button
                type="button"
                onClick={() => setChartType("candlestick")}
                style={buttonStyle(chartType === "candlestick")}
              >
                Candlestick
              </button>
            </div>

            {/* LINE CHART */}
            {chartType === "line" && (
              <div style={{ width: "100%", height: "360px" }}>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--chart-grid)"
                      />

                      <XAxis
                        dataKey="date"
                        tick={{
                          fontSize: 11,
                          fill: "var(--muted)",
                        }}
                        axisLine={{
                          stroke: "var(--border)",
                        }}
                        tickLine={false}
                      />

                      <YAxis
                        domain={["auto", "auto"]}
                        tick={{
                          fontSize: 11,
                          fill: "var(--muted)",
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "var(--panel)",
                          border: "1px solid var(--border)",
                          borderRadius: "9px",
                          color: "var(--text)",
                        }}
                        labelStyle={{
                          color: "var(--text)",
                        }}
                        itemStyle={{
                          color: "#14B8A6",
                        }}
                        formatter={(value) => [
                          formatPrice(value),
                          "Closing Price",
                        ]}
                      />

                      <Line
                        type="monotone"
                        dataKey="price"
                        stroke="#14B8A6"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{
                          r: 5,
                          fill: "#14B8A6",
                        }}
                        name="Closing Price"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={mutedText}>
                    No historical chart data available for this range.
                  </p>
                )}
              </div>
            )}

            {/* CANDLESTICK CHART */}
            {chartType === "candlestick" && (
              <div style={{ width: "100%", minHeight: "360px" }}>
                {chartData.length > 0 ? (
                  <CandlestickChartView data={chartData} />
                ) : (
                  <p style={mutedText}>
                    No historical chart data available for this range.
                  </p>
                )}
              </div>
            )}

            <p
              style={{
                ...mutedText,
                fontSize: "12px",
                marginTop: "15px",
                marginBottom: 0,
              }}
            >
              Historical data is provided for educational and analytical purposes.
            </p>
          </div>

          {/* PERFORMANCE METRICS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
              marginBottom: "22px",
            }}
          >
            {metrics.map((metric) => (
              <div
                key={metric.label}
                style={metricCardStyle}
              >
                <p
                  style={{
                    ...mutedText,
                    fontSize: "13px",
                    margin: "0 0 12px",
                  }}
                >
                  {metric.label}
                </p>

                <h3
                  style={{
                    margin: 0,
                    fontSize: "21px",
                    color: metric.color || "var(--text)",
                    overflowWrap: "anywhere",
                  }}
                >
                  {formatPrice(metric.value)}
                </h3>
              </div>
            ))}

            {/* PERCENTAGE RETURN */}
            <div style={metricCardStyle}>
              <p
                style={{
                  ...mutedText,
                  fontSize: "13px",
                  margin: "0 0 12px",
                }}
              >
                Percentage Return
              </p>

              <h3
                style={{
                  margin: 0,
                  fontSize: "21px",
                  color:
                    percentageReturn === null
                      ? "var(--text)"
                      : percentageReturn >= 0
                      ? "#14B8A6"
                      : "#EF4444",
                }}
              >
                {formatPercentage(percentageReturn)}
              </h3>
            </div>
          </div>

          {/* TREND ANALYSIS */}
          <div style={panelStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "15px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "19px" }}>
                Trend Analysis
              </h2>

              <span
                style={{
                  background: `${trendColor}18`,
                  border: `1px solid ${trendColor}55`,
                  color: trendColor,
                  padding: "7px 14px",
                  borderRadius: "20px",
                  fontSize: "13px",
                  fontWeight: "700",
                }}
              >
                {trendLabel}
              </span>
            </div>

            <p
              style={{
                color: "var(--muted)",
                fontSize: "14px",
                lineHeight: "1.7",
                marginBottom: "20px",
              }}
            >
              The observed price movement is classified as a{" "}
              <strong style={{ color: trendColor }}>
                {trendLabel.toLowerCase()}
              </strong>{" "}
              over the selected historical period.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(160px, 1fr))",
                gap: "14px",
              }}
            >
              {[
                ["Starting Price", startingPrice],
                ["Ending Price", endingPrice],
                ["Price Range", priceRange],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--border)",
                    borderRadius: "9px",
                    padding: "16px",
                  }}
                >
                  <p
                    style={{
                      ...mutedText,
                      margin: "0 0 8px",
                      fontSize: "13px",
                    }}
                  >
                    {label}
                  </p>

                  <strong style={{ fontSize: "17px" }}>
                    {formatPrice(value)}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* LEARNING SECTION */}
          <div style={panelStyle}>
            <div style={{ marginBottom: "24px" }}>
              <span
                style={{
                  color: "#14B8A6",
                  fontSize: "11px",
                  fontWeight: "700",
                  letterSpacing: "1.2px",
                }}
              >
                STOCKPULSE LEARNING
              </span>

              <h2 style={{ margin: "8px 0", fontSize: "19px" }}>
                Learn While Analysing
              </h2>

              <p style={{ ...mutedText, margin: 0, fontSize: "14px" }}>
                Understand the concepts behind the numbers.
              </p>
            </div>

            {/* PERCENTAGE RETURN EXPLANATION */}
            <div style={learningCardStyle}>
              <h3 style={{ marginTop: 0 }}>
                What is Percentage Return?
              </h3>

              <p
                style={{
                  ...mutedText,
                  fontSize: "14px",
                  lineHeight: "1.7",
                }}
              >
                Percentage return measures how much the price has increased
                or decreased compared with its starting price.
              </p>

              <p
                style={{
                  color: "var(--text)",
                  fontSize: "12px",
                  fontWeight: "600",
                  marginBottom: "10px",
                }}
              >
                Formula
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  padding: "18px",
                  background: "var(--panel-hover)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text)",
                  textAlign: "center",
                  fontSize: "14px",
                }}
              >
                <span>Percentage Return</span>
                <strong>=</strong>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span
                    style={{
                      borderBottom: "1px solid var(--muted)",
                      padding: "0 8px 7px",
                    }}
                  >
                    (Ending Price − Starting Price)
                  </span>

                  <span>Starting Price</span>
                </div>

                <strong>× 100</strong>
              </div>
            </div>

            {/* WORKED EXAMPLE */}
            <div style={learningCardStyle}>
              <h3 style={{ marginTop: 0 }}>
                Worked Example: {selectedSymbol}
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: "14px",
                  marginBottom: "18px",
                }}
              >
                {[
                  ["Starting Price", formatPrice(startingPrice)],
                  ["Ending Price", formatPrice(endingPrice)],
                  ["Percentage Return", formatPercentage(percentageReturn)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      background: "var(--panel-hover)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      padding: "14px",
                    }}
                  >
                    <p
                      style={{
                        ...mutedText,
                        fontSize: "12px",
                        margin: "0 0 9px",
                      }}
                    >
                      {label}
                    </p>

                    <strong
                      style={{
                        fontSize: "16px",
                        color:
                          label === "Percentage Return"
                            ? percentageReturn === null
                              ? "var(--text)"
                              : percentageReturn >= 0
                              ? "#14B8A6"
                              : "#EF4444"
                            : "var(--text)",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {value}
                    </strong>
                  </div>
                ))}
              </div>

              <p
                style={{
                  ...mutedText,
                  fontSize: "13px",
                  lineHeight: "1.7",
                  marginBottom: 0,
                }}
              >
                A negative percentage return indicates a decrease in price,
                while a positive percentage return indicates an increase.
                These values are calculated using the selected date range.
              </p>
            </div>
          </div>

          {/* DISCLAIMER */}
          <p
            style={{
              ...mutedText,
              fontSize: "12px",
              textAlign: "center",
              padding: "10px",
            }}
          >
            StockPulse is an educational and analytical application.
            Historical performance does not guarantee future results.
            This information is not investment advice.
          </p>
        </>
      )}
    </div>
  );
}

export default PerformanceAnalysis;
