
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw
} from "lucide-react";
import { modules } from "./learningModules";
import { saveLearningProgress } from "../api";

const quizData = [
  [
    { q: "What does owning a stock represent?", options: ["A loan to a company", "Ownership in a company", "A bank deposit", "A government bond"], a: 1 },
    { q: "Why do companies issue shares?", options: ["To raise capital", "To reduce employees", "To close operations", "To avoid all taxes"], a: 0 },
    { q: "Where are listed shares traded?", options: ["Hospitals", "Schools", "Stock exchanges", "Post offices"], a: 2 },
    { q: "Who is a shareholder?", options: ["A company employee only", "A person who owns company shares", "A stock exchange", "A market regulator"], a: 1 },
    { q: "What is the stock market?", options: ["A marketplace for securities", "A bank account", "A loan agreement", "A savings scheme"], a: 0 }
  ],
  [
    { q: "What is the full form of NSE?", options: ["National Stock Exchange", "National Securities Enterprise", "New Stock Establishment", "National Savings Exchange"], a: 0 },
    { q: "BSE is based in which Indian city?", options: ["Delhi", "Bengaluru", "Mumbai", "Chennai"], a: 2 },
    { q: "What is a stock exchange?", options: ["A marketplace for securities", "A type of bank", "A company department", "An insurance office"], a: 0 },
    { q: "What identifies a security during trading?", options: ["Home address", "Trading symbol", "Bank password", "Email address"], a: 1 },
    { q: "What does a stock broker help investors do?", options: ["Manufacture products", "Buy and sell securities", "Set company salaries", "Control stock prices"], a: 1 }
  ],
  [
    { q: "What does OHLC stand for?", options: ["Open, High, Low, Close", "Order, Hold, Limit, Cost", "Open, Hold, List, Capital", "Output, High, Level, Change"], a: 0 },
    { q: "What is the opening price?", options: ["Highest price of the year", "First traded price in a period", "Last traded price", "Average annual price"], a: 1 },
    { q: "What does the high price represent?", options: ["Lowest traded price", "Average traded price", "Highest traded price", "Previous closing price"], a: 2 },
    { q: "What is the closing price?", options: ["Last traded price in a period", "First traded price", "Lowest traded price", "Highest traded price"], a: 0 },
    { q: "Which value represents the lowest traded price?", options: ["Open", "Close", "High", "Low"], a: 3 }
  ],
  [
    { q: "What does a candlestick chart display?", options: ["Only company profits", "Price movement over time", "Employee numbers", "Bank balances"], a: 1 },
    { q: "What does a bullish candle indicate?", options: ["Close is above open", "Close is below open", "No trading occurred", "The stock is delisted"], a: 0 },
    { q: "What does a bearish candle indicate?", options: ["Close is above open", "Close is below open", "Price never changed", "Volume is zero"], a: 1 },
    { q: "What does the candle body represent?", options: ["Trading volume", "Difference between open and close", "Company revenue", "Market capitalization"], a: 1 },
    { q: "What do candle wicks show?", options: ["Highest and lowest prices", "Only closing price", "Company profits", "Number of shareholders"], a: 0 }
  ],
  [
    { q: "What is trading volume?", options: ["Share price", "Number of shares traded", "Company revenue", "Market capitalization"], a: 1 },
    { q: "High volume generally indicates:", options: ["Higher trading activity", "No market activity", "Guaranteed profit", "A fixed stock price"], a: 0 },
    { q: "Does volume measure share price?", options: ["Yes, always", "No, it measures quantity traded", "Only during market crashes", "Only for large companies"], a: 1 },
    { q: "Why is volume useful in analysis?", options: ["It shows trading activity", "It guarantees returns", "It predicts exact prices", "It removes investment risk"], a: 0 },
    { q: "Low volume generally indicates:", options: ["Lower trading activity", "Guaranteed loss", "Guaranteed profit", "Higher share price"], a: 0 }
  ],
  [
    { q: "How is percentage return calculated?", options: ["(Ending - Starting) / Starting × 100", "Starting + Ending", "Ending / 100", "Starting × Ending"], a: 0 },
    { q: "Starting price is ₹100 and ending price is ₹120. Return?", options: ["10%", "20%", "-20%", "120%"], a: 1 },
    { q: "A negative return indicates:", options: ["A price increase", "A price decrease", "No price change", "Guaranteed future growth"], a: 1 },
    { q: "Starting price is ₹200 and ending price is ₹180. Return?", options: ["10%", "-10%", "20%", "-20%"], a: 1 },
    { q: "Why use percentage returns?", options: ["To compare performance", "To guarantee profits", "To remove volatility", "To predict exact prices"], a: 0 }
  ],
  [
    { q: "What is an uptrend?", options: ["Higher highs and higher lows", "Lower highs and lower lows", "No price movement", "Only falling prices"], a: 0 },
    { q: "What is a downtrend?", options: ["Higher highs", "Lower highs and lower lows", "Constant prices", "Increasing volume only"], a: 1 },
    { q: "What is a sideways trend?", options: ["A strong upward movement", "A strong downward movement", "Movement within a relatively stable range", "A sudden price crash"], a: 2 },
    { q: "A higher high means:", options: ["A peak above the previous peak", "A low below the previous low", "No price change", "A lower closing price"], a: 0 },
    { q: "A lower low means:", options: ["A peak above the previous peak", "A low below the previous low", "A stable price", "A higher opening price"], a: 1 }
  ],
  [
    { q: "Why compare stocks?", options: ["To evaluate relative performance", "To guarantee returns", "To avoid all risks", "To fix share prices"], a: 0 },
    { q: "Why use percentage returns for comparison?", options: ["They help compare different-priced stocks", "They show company age", "They measure employee count", "They guarantee growth"], a: 0 },
    { q: "What is a benchmark?", options: ["A reference for performance comparison", "A bank password", "A trading fee", "A company employee"], a: 0 },
    { q: "Does a higher share price always mean a better stock?", options: ["Yes", "No", "Only for banks", "Only for large companies"], a: 1 },
    { q: "What is relative performance?", options: ["Performance compared with another investment", "A company's office location", "The number of shares issued", "A fixed stock price"], a: 0 }
  ],
  [
    { q: "What is investment risk?", options: ["Possibility of financial loss", "Guaranteed profit", "Fixed interest", "A stock exchange"], a: 0 },
    { q: "What is volatility?", options: ["Variation in price over time", "Company employee count", "Fixed annual return", "Trading symbol"], a: 0 },
    { q: "High volatility generally means:", options: ["Larger or more frequent price movements", "No price movement", "Guaranteed profit", "No investment risk"], a: 0 },
    { q: "Does low volatility mean zero risk?", options: ["Yes", "No", "Only for bonds", "Only for large companies"], a: 1 },
    { q: "Do past returns guarantee future returns?", options: ["Yes", "No", "Only during uptrends", "Only for index funds"], a: 1 }
  ],
  [
    { q: "What is stock analysis?", options: ["Examining information about a stock", "Guessing prices randomly", "Only checking company names", "Opening a bank account"], a: 0 },
    { q: "What does performance analysis examine?", options: ["Price changes and returns", "Employee attendance", "Office locations", "Company advertisements"], a: 0 },
    { q: "What does trend analysis study?", options: ["Historical price direction", "Company office design", "Employee salaries", "Bank account numbers"], a: 0 },
    { q: "What is stock comparison?", options: ["Comparing multiple stocks", "Changing stock symbols", "Creating a bank account", "Issuing company shares"], a: 0 },
    { q: "StockPulse primarily uses which type of market data?", options: ["Historical market data", "Guaranteed future prices", "Private bank records", "Unverified rumours"], a: 0 }
  ]
];

export default function Quizzes({ progress = {}, setActive }) {
  const [moduleId, setModuleId] = useState(1);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const questions = quizData[moduleId - 1];
  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.a ? 1 : 0),
    0
  );
  const percentage = Math.round((score / questions.length) * 100);
  const passed = percentage >= 80;

  const selectAnswer = (questionIndex, optionIndex) => {
    if (submitted) return;
    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: optionIndex
    }));
  };

  const submitQuiz = async () => {
    if (answeredCount !== questions.length) {
      setMessage("Please answer all five questions before submitting.");
      return;
    }

    setSaving(true);
    setMessage("");

    const updatedScores = {
      ...(progress.quiz_scores || {}),
      [String(moduleId)]: percentage
    };

    try {
      await saveLearningProgress({
        lesson_completed: progress.lesson_completed || [],
        quiz_scores: updatedScores,
        flashcards: progress.flashcards || {}
      });

      setSubmitted(true);
      setMessage("Your quiz score has been saved successfully.");
      window.dispatchEvent(new Event("learningProgressUpdated"));
    } catch {
      setMessage("Unable to save your score. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
    setMessage("");
  };

  const changeModule = (id) => {
    setModuleId(id);
    resetQuiz();
  };

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">STOCKPULSE ACADEMY</p>
          <h1>Knowledge <span>Quizzes</span></h1>
          <p className="welcome-text">
            Test your understanding of stock market concepts.
          </p>
        </div>

        <button className="primary-btn" onClick={() => setActive("Dashboard")}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      <div className="panel" style={{ padding: "20px", marginBottom: "20px" }}>
        <h3 style={{ marginBottom: "12px" }}>Select a Module</h3>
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

      <div className="panel" style={{ padding: "24px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "20px"
        }}>
          <div>
            <p className="eyebrow">MODULE {String(moduleId).padStart(2, "0")}</p>
            <h2>{modules[moduleId - 1].title}</h2>
          </div>
          <span style={{ color: "var(--muted)", fontSize: "12px" }}>
            {answeredCount} / {questions.length} answered
          </span>
        </div>

        {questions.map((question, index) => (
          <div
            key={`${moduleId}-${index}`}
            style={{
              padding: "18px",
              marginBottom: "14px",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              background: "var(--panel-hover)"
            }}
          >
            <h4 style={{ marginBottom: "14px", lineHeight: "1.5" }}>
              {index + 1}. {question.q}
            </h4>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "10px"
            }}>
              {question.options.map((option, optionIndex) => {
                const selected = answers[index] === optionIndex;
                const correct = question.a === optionIndex;

                let background = "transparent";
                let border = "var(--border)";

                if (submitted && correct) {
                  background = "rgba(20,184,166,.12)";
                  border = "#14b8a6";
                } else if (submitted && selected && !correct) {
                  background = "rgba(239,68,68,.10)";
                  border = "#ef4444";
                } else if (selected) {
                  background = "rgba(20,184,166,.10)";
                  border = "#14b8a6";
                }

                return (
                  <button
                    key={optionIndex}
                    onClick={() => selectAnswer(index, optionIndex)}
                    disabled={submitted}
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      borderRadius: "8px",
                      border: `1px solid ${border}`,
                      background,
                      color: "var(--text)",
                      cursor: submitted ? "default" : "pointer",
                      fontSize: "13px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <span style={{ color: "var(--muted)" }}>
                      {String.fromCharCode(65 + optionIndex)}.
                    </span>
                    {option}
                    {submitted && correct && (
                      <CheckCircle2 size={15} color="#14b8a6" />
                    )}
                    {submitted && selected && !correct && (
                      <XCircle size={15} color="#ef4444" />
                    )}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <p style={{
                color: "var(--muted)",
                fontSize: "12px",
                marginTop: "12px"
              }}>
                Correct answer: {question.options[question.a]}
              </p>
            )}
          </div>
        ))}

        {!submitted ? (
          <button
            className="primary-btn"
            onClick={submitQuiz}
            disabled={saving}
          >
            {saving ? "Saving..." : "Submit Quiz"}
            <ArrowRight size={16} />
          </button>
        ) : (
          <div style={{
            marginTop: "20px",
            padding: "22px",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            textAlign: "center"
          }}>
            <Trophy size={34} color="#14b8a6" />

            <h2 style={{ margin: "12px 0" }}>
              {score} / {questions.length}
            </h2>

            <h3 style={{ color: passed ? "#14b8a6" : "#ef4444" }}>
              {passed ? "Congratulations! You passed." : "Keep practising!"}
            </h3>

            <p style={{ color: "var(--muted)", marginTop: "8px" }}>
              Your score: {percentage}% | Passing score: 80%
            </p>

            <button
              className="primary-btn"
              onClick={resetQuiz}
              style={{ marginTop: "18px" }}
            >
              <RotateCcw size={15} /> Retake Quiz
            </button>
          </div>
        )}

        {message && (
          <p style={{
            color: message.includes("Unable") || message.includes("Please")
              ? "#ef4444"
              : "#14b8a6",
            fontSize: "12px",
            marginTop: "15px"
          }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
