/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { cardCorner, cardStyle } from "./quiz-data";

export function MBTIIntro({ onTakeQuiz, onAlreadyKnow, onBack }: any) {
  return (
    <div
      className="morph-in"
      style={{
        minHeight: "calc(100vh - 70px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 720, textAlign: "center" }}>
        <button
          onClick={onBack}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--ink-soft)",
            fontSize: 12,
            fontFamily: "inherit",
            padding: 0,
            display: "block",
            margin: "0 auto 28px",
          }}
        >
          ← back to garden
        </button>

        <div className="eyebrow" style={{ marginBottom: 14 }}>
          step 01
        </div>
        <h1 className="display" style={{ fontSize: 56, fontWeight: 400, margin: "0 0 12px", letterSpacing: "-0.025em", lineHeight: 1.05 }}>
          Discover{" "}
          <em className="display-italic">
            how you
            <br />
            think.
          </em>
        </h1>
        <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 auto 48px", maxWidth: 460, lineHeight: 1.5 }}>
          Your MBTI shapes how Nurtura teaches you. Take a short questionnaire,
          or skip ahead if you already know your type.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 560, margin: "0 auto" }}>
          <button onClick={onTakeQuiz} style={cardStyle}>
            <div style={{ ...cardCorner, background: "var(--sage)" }} />
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              recommended
            </div>
            <div className="display" style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}>
              Take the <em className="display-italic">questionnaire</em>
            </div>
            <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.45 }}>
              60 prompts, ~6 minutes. We&apos;ll calculate your type for you.
            </div>
          </button>

          <button
            onClick={onAlreadyKnow}
            style={{ ...cardStyle, background: "var(--bark)", color: "var(--on-bark)" }}
          >
            <div style={{ ...cardCorner, background: "var(--sage-leaf)", opacity: 0.35 }} />
            <div className="eyebrow" style={{ marginBottom: 12, color: "var(--on-bark-faint)" }}>
              quick
            </div>
            <div className="display" style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}>
              I already <em className="display-italic">know</em>
            </div>
            <div style={{ fontSize: 13, color: "var(--on-bark-soft)", lineHeight: 1.45 }}>
              Enter your four letters and start growing.
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
