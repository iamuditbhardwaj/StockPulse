
import { useState } from "react";
import { CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";
import { modules } from "./learningModules";
import { saveLearningProgress } from "../api";

const lessonContent = [
  {
    sections: [
      {
        heading: "What is the Stock Market?",
        text: "The stock market is a place where shares of publicly listed companies are bought and sold. It allows companies to raise money and gives investors an opportunity to own a small part of a company."
      },
      {
        heading: "Why does the Stock Market exist?",
        text: "Companies need funds to expand their operations, develop products and grow their businesses. By issuing shares, companies can raise capital from investors."
      },
      {
        heading: "How does it work?",
        text: "Investors place buy and sell orders through brokers. Stock exchanges provide a regulated platform where these orders can be matched."
      },
      {
        heading: "Example",
        text: "If a company has 1,00,000 shares and you purchase 100 shares, you own 0.1% of its shares."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is a Stock?",
        text: "A stock represents ownership in a company. When you own shares, you own a small portion of that business."
      },
      {
        heading: "What is a Stock Exchange?",
        text: "A stock exchange is a regulated marketplace where listed securities are bought and sold."
      },
      {
        heading: "Major Indian Exchanges",
        text: "The National Stock Exchange (NSE) and Bombay Stock Exchange (BSE) are two major stock exchanges in India."
      },
      {
        heading: "Example",
        text: "Reliance Industries is listed on Indian exchanges. Investors can trade its shares through a registered broker."
      }
    ]
  },
  {
    sections: [
      {
        heading: "Understanding Stock Prices",
        text: "Stock prices change as buyers and sellers interact in the market. Historical price data helps us understand how a stock has performed."
      },
      {
        heading: "OHLC Explained",
        text: "OHLC represents four important price values: Open, High, Low and Close."
      },
      {
        heading: "The Four Values",
        text: "Open: First traded price during a period. High: Highest traded price. Low: Lowest traded price. Close: Last traded price during that period."
      },
      {
        heading: "Example",
        text: "If a stock opens at ₹100, reaches ₹115, falls to ₹95 and closes at ₹110, its OHLC values are 100, 115, 95 and 110."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is a Candlestick Chart?",
        text: "A candlestick chart displays price movement over a selected time period. Each candle represents four values: Open, High, Low and Close."
      },
      {
        heading: "Bullish Candle",
        text: "A bullish candle forms when the closing price is higher than the opening price. It is commonly shown in green."
      },
      {
        heading: "Bearish Candle",
        text: "A bearish candle forms when the closing price is lower than the opening price. It is commonly shown in red."
      },
      {
        heading: "Understanding Wicks",
        text: "The upper and lower wicks show the highest and lowest prices reached during the selected period."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is Trading Volume?",
        text: "Trading volume is the total number of shares traded during a specific period."
      },
      {
        heading: "Why is Volume Important?",
        text: "Volume helps analysts understand the level of trading activity and participation in a stock."
      },
      {
        heading: "High and Low Volume",
        text: "High volume indicates greater trading activity. Low volume indicates less trading activity."
      },
      {
        heading: "Example",
        text: "If 50,000 shares are bought and sold during a day, the daily trading volume is 50,000 shares."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is Return?",
        text: "Return measures how much an investment has gained or lost over a period, usually expressed as a percentage."
      },
      {
        heading: "Percentage Return Formula",
        text: "Percentage Return = ((Ending Price - Starting Price) / Starting Price) × 100."
      },
      {
        heading: "Worked Example",
        text: "Suppose a stock increases from ₹100 to ₹120. Return = ((120 - 100) / 100) × 100 = 20%."
      },
      {
        heading: "Negative Returns",
        text: "If the price falls from ₹100 to ₹90, the percentage return is -10%. This represents a loss over the period."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is a Market Trend?",
        text: "A market trend describes the general direction in which a stock price moves over time."
      },
      {
        heading: "Uptrend",
        text: "An uptrend generally shows higher highs and higher lows over time."
      },
      {
        heading: "Downtrend",
        text: "A downtrend generally shows lower highs and lower lows over time."
      },
      {
        heading: "Sideways Trend",
        text: "A sideways trend occurs when prices move within a relatively stable range without a clear upward or downward direction."
      }
    ]
  },
  {
    sections: [
      {
        heading: "Why Compare Stocks?",
        text: "Comparing stocks helps investors understand how different companies or instruments have performed over the same period."
      },
      {
        heading: "What Can We Compare?",
        text: "We can compare percentage returns, historical prices, trading volume and other performance measures."
      },
      {
        heading: "Why Use Percentage Returns?",
        text: "Different stocks may have very different prices. Percentage returns make it easier to compare their relative performance."
      },
      {
        heading: "Example",
        text: "Stock A rises from ₹100 to ₹110, giving a 10% return. Stock B rises from ₹200 to ₹220, also giving a 10% return."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is Investment Risk?",
        text: "Investment risk refers to the possibility that an investment may produce an unexpected result, including a loss."
      },
      {
        heading: "What is Volatility?",
        text: "Volatility describes how much and how frequently the price of an asset changes over time."
      },
      {
        heading: "High and Low Volatility",
        text: "A highly volatile stock experiences larger price movements. A less volatile stock generally has smaller price movements."
      },
      {
        heading: "Important Reminder",
        text: "Historical performance and volatility do not guarantee future results. Every investment involves risk."
      }
    ]
  },
  {
    sections: [
      {
        heading: "What is Stock Analysis?",
        text: "Stock analysis involves examining available information to understand a company's stock and its historical performance."
      },
      {
        heading: "Performance Analysis",
        text: "Performance analysis examines starting price, ending price, percentage return, highest price and lowest price."
      },
      {
        heading: "Trend Analysis",
        text: "Trend analysis helps describe historical price direction as an uptrend, downtrend or sideways movement."
      },
      {
        heading: "Practical Application",
        text: "Use StockPulse Stock Explorer, Performance Analysis and Stock Comparison to explore historical data and apply the concepts you have learned."
      }
    ]
  }
];

export default function Lessons({ progress = {}, setActive }) {
  const [selectedModule, setSelectedModule] = useState(1);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const completed = progress.lesson_completed || [];
  const currentModule = modules[selectedModule - 1];
  const content = lessonContent[selectedModule - 1];

  const markCompleted = async () => {
    const updated = [...new Set([...completed, selectedModule])];

    setSaving(true);
    setMessage("");

    try {
      await saveLearningProgress({
        lesson_completed: updated,
        quiz_scores: progress.quiz_scores || {},
        flashcards: progress.flashcards || {}
      });

      setMessage("Lesson completion saved successfully!");
      window.dispatchEvent(new Event("learningProgressUpdated"));
    } catch {
      setMessage("Unable to save progress. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">STOCKPULSE ACADEMY</p>
          <h1>Learning <span>Lessons</span></h1>
          <p className="welcome-text">
            Understand stock market concepts through simple explanations.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setActive("Dashboard")}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      <div className="lesson-layout">
        <div className="panel lesson-module-panel">
          <h3 className="lesson-module-heading">Learning Modules</h3>
          <p className="lesson-module-hint">Choose a module to explore its lesson.</p>
          <div className="lesson-module-list">

          {modules.map((module) => (
            <button
              key={module.id}
              onClick={() => {
                setSelectedModule(module.id);
                setMessage("");
              }}
              className={`lesson-module-button ${
                selectedModule === module.id ? "active" : ""
              }`}
            >
              <span className="lesson-module-number">
                MODULE {String(module.id).padStart(2, "0")}
              </span>

              <span className="lesson-module-title">
                {module.title}
              </span>

              {completed.includes(module.id) && (
                <CheckCircle2
                  size={14}
                  color="#14b8a6"
                  style={{ float: "right" }}
                />
              )}
            </button>
          ))}
          </div>
        </div>

        <div className="panel lesson-content-panel">
          <p className="eyebrow">
            MODULE {String(selectedModule).padStart(2, "0")}
          </p>

          <h2 style={{ fontSize: "22px", marginBottom: "12px" }}>
            {currentModule.title}
          </h2>

          <p style={{
            color: "var(--muted)",
            fontSize: "13px",
            marginBottom: "25px"
          }}>
            {currentModule.description}
          </p>

          {content.sections.map((section, index) => (
            <div key={index} className="lesson-section">
              <h3 className="lesson-section-heading">
                {section.heading}
              </h3>

              <p className="lesson-section-text">
                {section.text}
              </p>
            </div>
          ))}

          {message && (
            <p style={{
              color: message.startsWith("Lesson completion")
                ? "#14b8a6"
                : "#f87171",
              fontSize: "12px",
              marginTop: "15px"
            }}>
              {message}
            </p>
          )}

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
            marginTop: "20px"
          }}>
            <button
              className="primary-btn"
              disabled={saving}
              onClick={markCompleted}
            >
              <CheckCircle2 size={16} />
              {saving ? "Saving..." : completed.includes(selectedModule)
                ? "Completed"
                : "Mark Lesson Complete"}
            </button>

            <button
              className="primary-btn"
              onClick={() => {
                if (selectedModule < 10) {
                  setSelectedModule(selectedModule + 1);
                  setMessage("");
                } else {
                  setActive("Quizzes");
                }
              }}
            >
              {selectedModule === 10 ? "Go to Quizzes" : "Next Lesson"}
              <ArrowRight size={16} />
            </button>
          </div>

          <button
            className="text-btn"
            style={{ marginTop: "20px" }}
            onClick={() => setActive("Quizzes")}
          >
            Take this module's quiz
          </button>
        </div>
      </div>

      <p style={{
        color: "var(--muted)",
        fontSize: "11px",
        marginTop: "20px"
      }}>
        Educational content only. This application does not provide
        investment recommendations or guarantee market returns.
      </p>
    </div>
  );
}
