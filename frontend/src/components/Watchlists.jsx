
import { useEffect, useState } from "react";
import api from "../api";
import { Plus, Trash2, X, RefreshCw } from "lucide-react";

function getErrorMessage(error) {
  return (
    error.response?.data?.detail ||
    error.response?.data?.message ||
    error.message ||
    "Something went wrong."
  );
}

function Watchlists() {
  const [watchlists, setWatchlists] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [stocks, setStocks] = useState([]);

  const [newName, setNewName] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("");

  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const activeWatchlist = watchlists.find(
    (item) => item.id === activeId
  );

  const loadWatchlists = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/watchlists");
      const data = response.data;

      setWatchlists(data.watchlists || []);
      setActiveId(data.active_watchlist || "");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadStocks = async () => {
    try {
      const response = await api.get("/stocks");
      const data = response.data;

      const instruments = Array.isArray(data)
        ? data
        : data.stocks || data.data || [];

      setStocks(instruments);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    // Defer initial requests so their loading updates happen after the effect.
    Promise.resolve().then(() => {
      loadWatchlists();
      loadStocks();
    });
  }, []);

  const createWatchlist = async (event) => {
    event.preventDefault();

    if (!newName.trim()) {
      setError("Please enter a watchlist name.");
      return;
    }

    try {
      setWorking(true);
      setError("");
      setMessage("");

      const response = await api.post("/watchlists", {
        name: newName.trim(),
      });

      setMessage(response.data.message);
      setNewName("");

      await loadWatchlists();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  const activateWatchlist = async (id) => {
    try {
      setWorking(true);
      setError("");
      setMessage("");

      const response = await api.put(
        `/watchlists/${id}/active`
      );

      setMessage(response.data.message);
      await loadWatchlists();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  const deleteWatchlist = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this watchlist?"
      )
    ) {
      return;
    }

    try {
      setWorking(true);
      setError("");
      setMessage("");

      const response = await api.delete(`/watchlists/${id}`);

      setMessage(response.data.message);
      await loadWatchlists();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  const addStock = async (event) => {
    event.preventDefault();

    if (!selectedSymbol || !activeId) {
      setError("Select a stock and an active watchlist.");
      return;
    }

    try {
      setWorking(true);
      setError("");
      setMessage("");

      const response = await api.post(
        `/watchlists/${activeId}/stocks/${encodeURIComponent(
          selectedSymbol
        )}`
      );

      setMessage(response.data.message);
      setSelectedSymbol("");

      await loadWatchlists();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  const removeStock = async (symbol) => {
    try {
      setWorking(true);
      setError("");
      setMessage("");

      const response = await api.delete(
        `/watchlists/${activeId}/stocks/${encodeURIComponent(
          symbol
        )}`
      );

      setMessage(response.data.message);
      await loadWatchlists();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setWorking(false);
    }
  };

  const styles = {
    section: {
      display: "grid",
      gap: "22px",
    },
    panel: {
      background: "var(--panel, #142337)",
      border: "1px solid var(--border, #263548)",
      borderRadius: "14px",
      padding: "22px",
    },
    heading: {
      fontSize: "20px",
      fontWeight: 700,
      marginBottom: "6px",
    },
    muted: {
      color: "var(--muted, #94A3B8)",
      fontSize: "13px",
    },
    input: {
      background: "var(--input-bg, #080B10)",
      color: "var(--text, #E5E7EB)",
      border: "1px solid var(--border, #263548)",
      borderRadius: "8px",
      padding: "11px 12px",
      minWidth: 0,
      flex: 1,
    },
    button: {
      background: "#14B8A6",
      color: "#071411",
      border: "none",
      borderRadius: "8px",
      padding: "11px 15px",
      fontWeight: 700,
      cursor: "pointer",
    },
    secondaryButton: {
      background: "transparent",
      color: "var(--text, #E5E7EB)",
      border: "1px solid var(--border, #263548)",
      borderRadius: "8px",
      padding: "9px 12px",
      cursor: "pointer",
    },
    dangerButton: {
      background: "transparent",
      color: "#EF4444",
      border: "1px solid #7F1D1D",
      borderRadius: "8px",
      padding: "8px",
      cursor: "pointer",
    },
    row: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
      flexWrap: "wrap",
    },
  };

  if (loading) {
    return <p>Loading your watchlists...</p>;
  }

  return (
    <div style={styles.section}>
      <div style={styles.row}>
        <div>
          <h2 style={styles.heading}>My Watchlists</h2>
          <p style={styles.muted}>
            Organise and track the stocks you want to follow.
          </p>
        </div>

        <button
          style={styles.secondaryButton}
          onClick={() => {
            loadWatchlists();
            loadStocks();
          }}
          disabled={working}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ color: "#EF4444" }}>{error}</div>
      )}

      {message && (
        <div style={{ color: "#14B8A6" }}>{message}</div>
      )}

      <div style={styles.panel}>
        <h3 style={styles.heading}>Create a Watchlist</h3>

        <form onSubmit={createWatchlist} style={styles.row}>
          <input
            style={styles.input}
            placeholder="Enter watchlist name"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            maxLength={60}
          />

          <button
            type="submit"
            style={styles.button}
            disabled={working}
          >
            <Plus size={16} /> Create
          </button>
        </form>
      </div>

      <div style={styles.panel}>
        <h3 style={styles.heading}>Your Watchlists</h3>

        <div style={{ display: "grid", gap: "12px" }}>
          {watchlists.map((watchlist) => {
            const isActive = watchlist.id === activeId;

            return (
              <div
                key={watchlist.id}
                style={{
                  ...styles.row,
                  border: isActive
                    ? "1px solid #14B8A6"
                    : "1px solid var(--border, #263548)",
                  borderRadius: "10px",
                  padding: "14px",
                }}
              >
                <div>
                  <strong>{watchlist.name}</strong>
                  <p style={styles.muted}>
                    {watchlist.stocks.length} saved stocks
                    {isActive ? " · Active" : ""}
                  </p>
                </div>

                <div style={styles.row}>
                  {!isActive && (
                    <button
                      style={styles.secondaryButton}
                      onClick={() =>
                        activateWatchlist(watchlist.id)
                      }
                      disabled={working}
                    >
                      Set Active
                    </button>
                  )}

                  <button
                    style={styles.dangerButton}
                    onClick={() => deleteWatchlist(watchlist.id)}
                    disabled={working}
                    title="Delete watchlist"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={styles.panel}>
        <div style={styles.row}>
          <div>
            <h3 style={styles.heading}>
              {activeWatchlist?.name || "Select a Watchlist"}
            </h3>
            <p style={styles.muted}>
              Stocks saved in your active watchlist
            </p>
          </div>
        </div>

        {activeWatchlist && (
          <>
            <form
              onSubmit={addStock}
              style={{ ...styles.row, margin: "20px 0" }}
            >
              <select
                style={styles.input}
                value={selectedSymbol}
                onChange={(event) =>
                  setSelectedSymbol(event.target.value)
                }
              >
                <option value="">Select a stock</option>

                {stocks.map((stock) => (
                  <option
                    key={stock.symbol}
                    value={stock.symbol}
                  >
                    {stock.company} ({stock.symbol})
                  </option>
                ))}
              </select>

              <button
                type="submit"
                style={styles.button}
                disabled={working || !selectedSymbol}
              >
                <Plus size={16} /> Add Stock
              </button>
            </form>

            {activeWatchlist.stocks.length === 0 ? (
              <p style={styles.muted}>
                No stocks saved in this watchlist yet.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "10px" }}>
                {activeWatchlist.stocks.map((stock) => (
                  <div
                    key={stock.symbol}
                    style={{
                      ...styles.row,
                      padding: "13px",
                      borderBottom:
                        "1px solid var(--border, #263548)",
                    }}
                  >
                    <div>
                      <strong>{stock.company}</strong>
                      <p style={styles.muted}>
                        {stock.symbol}
                      </p>
                    </div>

                    <button
                      style={styles.dangerButton}
                      onClick={() => removeStock(stock.symbol)}
                      disabled={working}
                      title="Remove stock"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Watchlists;
