
import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCw, CheckCircle2, Layers } from "lucide-react";
import { modules } from "./learningModules";
import { saveLearningProgress } from "../api";

const flashcardData = [
  [
    ["What is a stock?", "A stock represents ownership in a company."],
    ["Why do companies issue shares?", "To raise capital for business growth and expansion."],
    ["What is a stock market?", "A marketplace where shares and other securities are bought and sold."],
    ["What is a shareholder?", "A person or organization that owns shares in a company."],
    ["What is a stock broker?", "An intermediary that helps investors buy and sell securities."]
  ],
  [
    ["What is NSE?", "The National Stock Exchange is one of India's major stock exchanges."],
    ["What is BSE?", "The Bombay Stock Exchange is one of India's major stock exchanges."],
    ["What is a stock exchange?", "A regulated marketplace for trading listed securities."],
    ["What is a listed company?", "A company whose securities are admitted for trading on a stock exchange."],
    ["What is a trading symbol?", "A short code used to identify a security in the market."]
  ],
  [
    ["What does OHLC stand for?", "Open, High, Low and Close."],
    ["What is the opening price?", "The first traded price during a selected period."],
    ["What is the highest price?", "The highest traded price during a selected period."],
    ["What is the lowest price?", "The lowest traded price during a selected period."],
    ["What is the closing price?", "The last traded price during a selected period."]
  ],
  [
    ["What is a candlestick chart?", "A chart that displays price movement using individual candles."],
    ["What is a bullish candle?", "A candle where the closing price is higher than the opening price."],
    ["What is a bearish candle?", "A candle where the closing price is lower than the opening price."],
    ["What does a candle body show?", "The difference between the opening and closing prices."],
    ["What do candle wicks show?", "The highest and lowest prices reached during the period."]
  ],
  [
    ["What is trading volume?", "The number of shares traded during a selected period."],
    ["What does high volume indicate?", "A higher level of trading activity."],
    ["What does low volume indicate?", "A lower level of trading activity."],
    ["Is volume the same as price?", "No. Volume measures quantity traded, while price measures the value of a share."],
    ["Why study volume?", "It helps understand trading activity and market participation."]
  ],
  [
    ["What is percentage return?", "The percentage gain or loss compared with the starting price."],
    ["What is the return formula?", "((Ending Price - Starting Price) / Starting Price) × 100."],
    ["What is a positive return?", "A positive return occurs when the ending price is higher than the starting price."],
    ["What is a negative return?", "A negative return occurs when the ending price is lower than the starting price."],
    ["What is a 10% return on ₹100?", "A 10% gain means the ending price is ₹110, ignoring costs."]
  ],
  [
    ["What is an uptrend?", "A general upward movement with higher highs and higher lows."],
    ["What is a downtrend?", "A general downward movement with lower highs and lower lows."],
    ["What is a sideways trend?", "Price movement within a relatively stable range."],
    ["What is a higher high?", "A price peak higher than the previous peak."],
    ["What is a lower low?", "A price low below the previous low."]
  ],
  [
    ["Why compare stocks?", "To understand differences in their performance over the same period."],
    ["Why use percentage returns?", "They help compare performance across stocks with different prices."],
    ["What is a benchmark?", "A reference index or standard used to evaluate performance."],
    ["What is relative performance?", "How one investment performs compared with another."],
    ["Does a higher share price mean a better stock?", "No. Share prices alone do not determine investment quality."]
  ],
  [
    ["What is investment risk?", "The possibility of an unexpected outcome, including financial loss."],
    ["What is volatility?", "The degree of variation in an asset's price over time."],
    ["What is high volatility?", "Larger or more frequent price movements."],
    ["Does low volatility mean no risk?", "No. Every investment carries some level of risk."],
    ["Do past returns guarantee future returns?", "No. Historical performance does not guarantee future results."]
  ],
  [
    ["What is stock analysis?", "Examining available information to understand a stock's characteristics and performance."],
    ["What is performance analysis?", "Evaluating price changes and returns over a selected period."],
    ["What is trend analysis?", "Studying historical price direction and patterns."],
    ["What is stock comparison?", "Comparing two or more stocks using common measures."],
    ["What is the purpose of StockPulse?", "To help users learn stock market concepts and analyse historical market data."]
  ]
];

export default function Flashcards({ progress = {}, setActive }) {
  const [moduleId, setModuleId] = useState(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedOverride, setReviewedOverride] = useState(null);
  const reviewed = reviewedOverride ?? progress.flashcards ?? {};
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const cards = flashcardData[moduleId - 1];
  const currentCard = cards[cardIndex];
  const reviewedCards = reviewed[String(moduleId)] || [];

  const saveReview = async (knowIt) => {
    const updatedCards = knowIt
      ? [...new Set([...reviewedCards, cardIndex])]
      : reviewedCards.filter((id) => id !== cardIndex);

    const updated = {
      ...reviewed,
      [String(moduleId)]: updatedCards
    };

    setReviewedOverride(updated);
    setSaving(true);
    setMessage("");

    try {
      await saveLearningProgress({
        lesson_completed: progress.lesson_completed || [],
        quiz_scores: progress.quiz_scores || {},
        flashcards: updated
      });

      setMessage(
        knowIt ? "Card marked as known!" : "Card added to your revision list."
      );
      window.dispatchEvent(new Event("learningProgressUpdated"));
    } catch {
      setMessage("Unable to save review progress. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const changeModule = (id) => {
    setModuleId(id);
    setCardIndex(0);
    setFlipped(false);
    setMessage("");
  };

  const changeCard = (index) => {
    setCardIndex(index);
    setFlipped(false);
    setMessage("");
  };

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">STOCKPULSE ACADEMY</p>
          <h1>Smart <span>Flashcards</span></h1>
          <p className="welcome-text">
            Revise important concepts and strengthen your understanding.
          </p>
        </div>

        <button className="primary-btn" onClick={() => setActive("Dashboard")}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      <div className="panel" style={{ padding: "20px", marginBottom: "20px" }}>
        <h3 style={{ marginBottom: "13px" }}>Choose a Module</h3>

        <select
          value={moduleId}
          onChange={(e) => changeModule(Number(e.target.value))}
          style={{
            width: "100%",
            maxWidth: "500px",
            padding: "12px",
            borderRadius: "8px",
            background: "var(--panel-hover)",
            border: "1px solid var(--border)",
            color: "var(--text)"
          }}
        >
          {modules.map((module) => (
            <option key={module.id} value={module.id}>
              Module {String(module.id).padStart(2, "0")} - {module.title}
            </option>
          ))}
        </select>
      </div>

      <div className="panel" style={{
        padding: "25px",
        maxWidth: "750px",
        margin: "auto",
        textAlign: "center"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          color: "var(--muted)",
          fontSize: "12px",
          marginBottom: "20px"
        }}>
          <span>MODULE {String(moduleId).padStart(2, "0")}</span>
          <span>{cardIndex + 1} / {cards.length}</span>
        </div>

        <div
          onClick={() => setFlipped(!flipped)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped(!flipped);
            }
          }}
          style={{
            minHeight: "240px",
            padding: "35px 20px",
            background: flipped ? "rgba(20,184,166,.10)" : "var(--panel-hover)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer"
          }}
        >
          <Layers size={28} color="#14b8a6" />

          <p style={{
            color: "#14b8a6",
            fontSize: "11px",
            fontWeight: "700",
            margin: "15px 0"
          }}>
            {flipped ? "ANSWER" : "QUESTION"}
          </p>

          <h2 style={{
            fontSize: "20px",
            lineHeight: "1.6",
            maxWidth: "550px"
          }}>
            {flipped ? currentCard[1] : currentCard[0]}
          </h2>

          <p style={{
            color: "var(--muted)",
            fontSize: "11px",
            marginTop: "20px"
          }}>
            Click the card to {flipped ? "see question" : "reveal answer"}
          </p>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginTop: "20px"
        }}>
          <button
            className="primary-btn"
            onClick={() => setFlipped(!flipped)}
          >
            <RotateCw size={15} /> Flip Card
          </button>

          <button
            className="primary-btn"
            disabled={saving}
            onClick={() => saveReview(false)}
          >
            Revise Again
          </button>

          <button
            className="primary-btn"
            disabled={saving}
            onClick={() => saveReview(true)}
          >
            <CheckCircle2 size={15} /> Know It
          </button>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "25px"
        }}>
          <button
            className="text-btn"
            disabled={cardIndex === 0}
            onClick={() => changeCard(cardIndex - 1)}
          >
            <ArrowLeft size={15} /> Previous
          </button>

          <span style={{ color: "var(--muted)", fontSize: "11px" }}>
            {reviewedCards.length} of {cards.length} known
          </span>

          <button
            className="text-btn"
            disabled={cardIndex === cards.length - 1}
            onClick={() => changeCard(cardIndex + 1)}
          >
            Next <ArrowRight size={15} />
          </button>
        </div>

        {message && (
          <p style={{
            color: "#14b8a6",
            fontSize: "12px",
            marginTop: "18px"
          }}>
            {message}
          </p>
        )}
      </div>

      <p style={{
        color: "var(--muted)",
        fontSize: "11px",
        textAlign: "center",
        marginTop: "20px"
      }}>
        Flashcard reviews are tracked separately from module completion.
      </p>
    </div>
  );
}
