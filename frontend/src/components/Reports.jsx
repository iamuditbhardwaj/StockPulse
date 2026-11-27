
import { useEffect, useRef, useState } from "react";
import api from "../api";

function Reports({ instruments = [] }) {
  const [selectedSymbolState, setSelectedSymbol] = useState("");
  const selectedSymbol = selectedSymbolState || instruments[0]?.symbol || "";
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const reportDetailsRef = useRef(null);

  // Scroll to report details when a report is selected.
  useEffect(() => {
    if (selectedReport && reportDetailsRef.current) {
      reportDetailsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedReport]);

  // Load report history.
  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/history");
      const reportList = response.data.reports || [];

      setReports([...reportList].reverse());
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load report history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Defer the initial request so loading state updates happen after the effect.
    Promise.resolve().then(loadReports);
  }, []);

  // Generate a new report.
  const generateReport = async () => {
    if (!selectedSymbol) {
      setError("Please select an instrument.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setMessage("");
      setSelectedReport(null);

      const response = await api.post(
        `/reports/${encodeURIComponent(selectedSymbol)}`
      );

      setSelectedReport(response.data);
      setMessage("Report generated successfully.");

      await loadReports();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to generate report."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Download PDF or CSV.
  const downloadReport = async (symbol, format) => {
    const key = `${symbol}-${format}`;

    try {
      setDownloading(key);
      setError("");
      setMessage("");

      const response = await api.get(
        `/reports/${encodeURIComponent(symbol)}/download`,
        {
          params: { format },
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type:
          format === "pdf"
            ? "application/pdf"
            : "text/csv;charset=utf-8",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${symbol.replaceAll("/", "_")}_report.${format}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setMessage(
        `${format.toUpperCase()} report downloaded successfully.`
      );
    } catch {
      setError(
        `Unable to download ${format.toUpperCase()} report.`
      );
    } finally {
      setDownloading("");
    }
  };

  // Format percentage return.
  const formatReturn = (value) => {
    const number = Number(value);

    if (!Number.isFinite(number)) return "N/A";

    return `${number > 0 ? "+" : ""}${number.toFixed(2)}%`;
  };

  // Theme-aware shared styles.
  const panelStyle = {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "22px",
  };

  const buttonStyle = {
    padding: "11px 16px",
    border: "none",
    borderRadius: "8px",
    background: "#14B8A6",
    color: "#061016",
    fontWeight: "600",
    cursor: "pointer",
  };

  const secondaryButton = {
    ...buttonStyle,
    background: "var(--panel-hover)",
    color: "var(--text)",
    border: "1px solid var(--border)",
  };

  const tableCell = {
    padding: "15px 12px",
    borderBottom: "1px solid var(--border)",
    textAlign: "left",
    whiteSpace: "nowrap",
    color: "var(--text)",
  };

  const mutedText = {
    color: "var(--muted)",
  };

  const selectStyle = {
    padding: "12px",
    minWidth: "260px",
    maxWidth: "100%",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
    outline: "none",
  };

  const performance = selectedReport?.performance || {};
  const trendAnalysis = selectedReport?.trend_analysis || {};

  return (
    <div style={{ color: "var(--text)", minWidth: 0 }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: "26px" }}>
        <h2 style={{ margin: "0 0 8px" }}>
          Reports
        </h2>

        <p style={{ ...mutedText, margin: 0 }}>
          Generate, view and download your stock analysis reports.
        </p>
      </div>

      {/* ERROR MESSAGE */}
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

      {/* SUCCESS MESSAGE */}
      {message && (
        <div
          style={{
            ...panelStyle,
            borderColor: "#14B8A6",
            color: "#14B8A6",
          }}
          role="status"
        >
          {message}
        </div>
      )}

      {/* GENERATE REPORT */}
      <div style={panelStyle}>
        <h3 style={{ marginTop: 0, marginBottom: "18px" }}>
          Generate New Report
        </h3>

        <div
          style={{
            display: "flex",
            gap: "14px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            disabled={instruments.length === 0 || generating}
            style={selectStyle}
          >
            <option value="">Select an instrument</option>

            {instruments.map((instrument) => (
              <option
                key={instrument.symbol}
                value={instrument.symbol}
              >
                {instrument.company} ({instrument.symbol})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={generateReport}
            disabled={generating || !selectedSymbol}
            style={{
              ...buttonStyle,
              opacity: generating || !selectedSymbol ? 0.6 : 1,
              cursor:
                generating || !selectedSymbol
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {generating ? "Generating..." : "Generate Report"}
          </button>
        </div>

        {instruments.length === 0 && (
          <p style={mutedText}>
            No instruments are currently available.
          </p>
        )}
      </div>

      {/* GENERATED REPORT DETAILS */}
      {selectedReport && (
        <div
          ref={reportDetailsRef}
          style={{
            ...panelStyle,
            scrollMarginTop: "25px",
            minWidth: 0,
          }}
        >
          {/* REPORT HEADER */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "20px",
              flexWrap: "wrap",
              marginBottom: "25px",
            }}
          >
            <div>
              <h3 style={{ margin: "0 0 10px" }}>
                Generated Report
              </h3>

              <p style={{ ...mutedText, margin: "5px 0" }}>
                {selectedReport.company} ({selectedReport.symbol})
              </p>

              <p style={{ ...mutedText, margin: "5px 0" }}>
                Generated: {selectedReport.report_date}
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                style={{
                  ...secondaryButton,
                  opacity: downloading ? 0.6 : 1,
                }}
                disabled={downloading !== ""}
                onClick={() =>
                  downloadReport(selectedReport.symbol, "pdf")
                }
              >
                {downloading === `${selectedReport.symbol}-pdf`
                  ? "Downloading..."
                  : "Download PDF"}
              </button>

              <button
                type="button"
                style={{
                  ...secondaryButton,
                  opacity: downloading ? 0.6 : 1,
                }}
                disabled={downloading !== ""}
                onClick={() =>
                  downloadReport(selectedReport.symbol, "csv")
                }
              >
                {downloading === `${selectedReport.symbol}-csv`
                  ? "Downloading..."
                  : "Download CSV"}
              </button>
            </div>
          </div>

          {/* PERFORMANCE ANALYSIS */}
          <h4 style={{ marginBottom: "16px" }}>
            Performance Analysis
          </h4>

          {Object.keys(performance).length === 0 ? (
            <p style={mutedText}>
              Performance information is unavailable.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "14px",
                marginBottom: "28px",
              }}
            >
              {Object.entries(performance).map(([key, value]) => (
                <div
                  key={key}
                  style={{
                    background: "var(--bg)",
                    padding: "18px",
                    borderRadius: "9px",
                    border: "1px solid var(--border)",
                    minWidth: 0,
                  }}
                >
                  <p
                    style={{
                      ...mutedText,
                      fontSize: "12px",
                      margin: "0 0 12px",
                      lineHeight: "1.5",
                    }}
                  >
                    {key.replaceAll("_", " ").toUpperCase()}
                  </p>

                  <strong
                    style={{
                      fontSize: "19px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {key === "percentage_return"
                      ? formatReturn(value)
                      : value ?? "N/A"}
                  </strong>
                </div>
              ))}
            </div>
          )}

          {/* TREND ANALYSIS */}
          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: "20px",
            }}
          >
            <h4 style={{ margin: "0 0 15px" }}>
              Trend Analysis
            </h4>

            {Object.keys(trendAnalysis).length === 0 ? (
              <p style={mutedText}>
                Trend information is unavailable.
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "14px",
                }}
              >
                <div>
                  <p style={{ ...mutedText, margin: "0 0 6px" }}>
                    Trend
                  </p>
                  <strong>
                    {trendAnalysis.trend ?? "N/A"}
                  </strong>
                </div>

                <div>
                  <p style={{ ...mutedText, margin: "0 0 6px" }}>
                    Price Range
                  </p>
                  <strong>
                    {trendAnalysis.price_range ?? "N/A"}
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* REPORT HISTORY */}
      <div style={panelStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "22px",
          }}
        >
          <h3 style={{ margin: 0 }}>
            Report History
          </h3>

          <button
            type="button"
            style={{
              ...secondaryButton,
              opacity: loading ? 0.6 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            onClick={loadReports}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh History"}
          </button>
        </div>

        {loading ? (
          <p style={mutedText}>
            Loading reports...
          </p>
        ) : reports.length === 0 ? (
          <p style={mutedText}>
            No reports available. Generate your first report above.
          </p>
        ) : (
          <div style={{ overflowX: "auto", width: "100%" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ color: "var(--muted)" }}>
                  <th style={tableCell}>Company</th>
                  <th style={tableCell}>Symbol</th>
                  <th style={tableCell}>Date</th>
                  <th style={tableCell}>Return</th>
                  <th style={tableCell}>Trend</th>
                  <th style={tableCell}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report, index) => {
                  const reportReturn =
                    report.performance?.percentage_return;

                  const returnNumber = Number(reportReturn);

                  return (
                    <tr
                      key={`${report.symbol}-${report.report_date}-${index}`}
                    >
                      <td style={tableCell}>
                        {report.company ?? "N/A"}
                      </td>

                      <td style={tableCell}>
                        {report.symbol ?? "N/A"}
                      </td>

                      <td style={tableCell}>
                        {report.report_date ?? "N/A"}
                      </td>

                      <td
                        style={{
                          ...tableCell,
                          color: Number.isFinite(returnNumber)
                            ? returnNumber >= 0
                              ? "#14B8A6"
                              : "#EF4444"
                            : "var(--muted)",
                        }}
                      >
                        {formatReturn(reportReturn)}
                      </td>

                      <td style={tableCell}>
                        {report.trend_analysis?.trend ?? "N/A"}
                      </td>

                      <td style={tableCell}>
                        <div
                          style={{
                            display: "flex",
                            gap: "7px",
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            type="button"
                            style={secondaryButton}
                            onClick={() => setSelectedReport(report)}
                          >
                            View
                          </button>

                          <button
                            type="button"
                            style={{
                              ...secondaryButton,
                              opacity: downloading ? 0.6 : 1,
                            }}
                            disabled={downloading !== ""}
                            onClick={() =>
                              downloadReport(report.symbol, "pdf")
                            }
                          >
                            PDF
                          </button>

                          <button
                            type="button"
                            style={{
                              ...secondaryButton,
                              opacity: downloading ? 0.6 : 1,
                            }}
                            disabled={downloading !== ""}
                            onClick={() =>
                              downloadReport(report.symbol, "csv")
                            }
                          >
                            CSV
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DISCLAIMER */}
      <p
        style={{
          color: "var(--muted)",
          fontSize: "12px",
          textAlign: "center",
          marginTop: "25px",
        }}
      >
        StockPulse reports are for educational purposes only
        and are not investment advice.
      </p>
    </div>
  );
}

export default Reports;
