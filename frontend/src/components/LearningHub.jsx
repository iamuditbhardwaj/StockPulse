
import { BookOpen, CheckCircle2, PlayCircle, Layers, Brain } from "lucide-react";

import { modules } from "./learningModules";

export default function LearningHub({
  progress = {},
  setActive,
}) {
  const completedLessons = progress.lesson_completed || [];
  const quizScores = progress.quiz_scores || {};

  const isCompleted = (id) =>
    completedLessons.includes(id) &&
    Number(quizScores[String(id)] || 0) >= 80;

  const completedCount = modules.filter(
    (module) => isCompleted(module.id)
  ).length;

  const percentage = Math.round((completedCount / modules.length) * 100);

  const cardStyle = {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "20px",
    color: "var(--text)",
  };

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">STOCKPULSE ACADEMY</p>
          <h1>Learning <span>Hub</span></h1>
          <p className="welcome-text">
            Build your stock market knowledge one module at a time.
          </p>
        </div>
      </div>

      <div style={{ ...cardStyle, marginBottom: "24px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "15px",
          flexWrap: "wrap",
        }}>
          <div>
            <p style={{ color: "var(--muted)", fontSize: "12px" }}>
              YOUR LEARNING PROGRESS
            </p>
            <h2 style={{ fontSize: "28px", margin: "8px 0" }}>
              {percentage}%
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "12px" }}>
              {completedCount} of 10 modules completed
            </p>
          </div>

          <BookOpen size={38} color="#14b8a6" />
        </div>

        <div className="progress-track" style={{ marginTop: "18px" }}>
          <div
            className="progress-fill"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Your Learning Path</h2>
          <p>Complete each lesson and pass its quiz to finish a module.</p>
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "16px",
      }}>
        {modules.map((module) => {
          const completed = isCompleted(module.id);
          const lessonDone = completedLessons.includes(module.id);

          return (
            <div key={module.id} style={cardStyle}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}>
                <span style={{
                  color: "#14b8a6",
                  fontSize: "11px",
                  fontWeight: "700",
                }}>
                  MODULE {String(module.id).padStart(2, "0")}
                </span>

                {completed ? (
                  <CheckCircle2 color="#14b8a6" size={21} />
                ) : (
                  <PlayCircle color="var(--muted)" size={21} />
                )}
              </div>

              <h3 style={{ fontSize: "15px", marginBottom: "10px" }}>
                {module.title}
              </h3>

              <p style={{
                color: "var(--muted)",
                fontSize: "12px",
                lineHeight: "1.6",
                minHeight: "40px",
              }}>
                {module.description}
              </p>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "17px 0",
                fontSize: "11px",
              }}>
                <span style={{ color: "var(--muted)" }}>
                  {module.level}
                </span>
                <span style={{ color: completed ? "#14b8a6" : "var(--muted)" }}>
                  {completed
                    ? "Completed"
                    : lessonDone
                    ? "Quiz pending"
                    : "Not completed"}
                </span>
              </div>

              <button
                className="primary-btn full-btn"
                onClick={() => setActive("Lessons")}
              >
                {completed ? "Revise Lesson" : "Start Learning"}
              </button>

              <button
                className="text-btn"
                style={{ marginTop: "13px" }}
                onClick={() => setActive("Quizzes")}
              >
                Take Module Quiz
              </button>
            </div>
          );
        })}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
        marginTop: "25px",
      }}>
        <div style={cardStyle}>
          <Layers color="#14b8a6" size={26} />
          <h3 style={{ margin: "12px 0 7px" }}>Flashcards</h3>
          <p style={{ color: "var(--muted)", fontSize: "12px" }}>
            Revise important stock market concepts.
          </p>
          <button
            className="text-btn"
            style={{ marginTop: "14px" }}
            onClick={() => setActive("Flashcards")}
          >
            Open Flashcards
          </button>
        </div>

        <div style={cardStyle}>
          <Brain color="#a78bfa" size={26} />
          <h3 style={{ margin: "12px 0 7px" }}>Knowledge Tests</h3>
          <p style={{ color: "var(--muted)", fontSize: "12px" }}>
            Test your understanding with module quizzes.
          </p>
          <button
            className="text-btn"
            style={{ marginTop: "14px" }}
            onClick={() => setActive("Quizzes")}
          >
            Open Quizzes
          </button>
        </div>
      </div>
    </div>
  );
}
