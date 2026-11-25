/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { MANUAL_TYPE_SLOTS } from "./quiz-data";

export function MBTIManualEntry({ onComplete, onBack }: any) {
  const [type, setType] = React.useState(["", "", "", ""]);
  const isComplete = type.every(Boolean);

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
      <div style={{ width: "100%", maxWidth: 540, textAlign: "center" }}>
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
            marginBottom: 24,
            display: "block",
          }}
        >
          ← back
        </button>

        <div className="eyebrow" style={{ marginBottom: 8 }}>
          I already know my type
        </div>
        <h1 className="display" style={{ fontSize: 38, fontWeight: 500, margin: "0 0 8px", letterSpacing: "-0.02em" }}>
          Enter your <em className="display-italic">MBTI</em>
        </h1>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: "0 0 36px" }}>
          Pick one letter from each pair.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
          {MANUAL_TYPE_SLOTS.map((slot, index) => (
            <div key={index}>
              <div className="eyebrow" style={{ fontSize: 9, marginBottom: 8 }}>
                {slot.label}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[slot.a, slot.b].map((letter) => (
                  <button
                    key={letter}
                    onClick={() =>
                      setType((current) => {
                        const next = [...current];
                        next[index] = letter;
                        return next;
                      })
                    }
                    style={{
                      padding: "14px 0",
                      borderRadius: 14,
                      border: type[index] === letter ? "2px solid var(--sage-deep)" : "1px solid var(--line)",
                      background: type[index] === letter ? "rgba(125,156,108,.12)" : "var(--cream)",
                      fontFamily: "var(--font-display)",
                      fontSize: 24,
                      fontWeight: 500,
                      cursor: "pointer",
                      color: "var(--ink)",
                      transition: "all .15s",
                    }}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="display" style={{ fontSize: 56, letterSpacing: "0.05em", marginBottom: 28, color: isComplete ? "var(--ink)" : "var(--ink-faint)" }}>
          {type.map((letter) => letter || "_").join("")}
        </div>

        <button
          onClick={() => onComplete(type.join(""))}
          disabled={!isComplete}
          className="btn-leaf"
          style={{ opacity: isComplete ? 1 : 0.4, cursor: isComplete ? "pointer" : "not-allowed" }}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
