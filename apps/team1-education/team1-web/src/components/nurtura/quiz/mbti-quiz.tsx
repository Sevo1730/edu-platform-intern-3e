/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { QUIZ_QUESTIONS_MN, linkStyle } from "./quiz-data";
import { calculateMbtiType } from "./quiz-utils";

export function MBTIQuiz({ onComplete, onBack, onSkip }: any) {
  const [answers, setAnswers] = React.useState({});
  const [index, setIndex] = React.useState(0);
  const total = QUIZ_QUESTIONS_MN.length;
  const question = QUIZ_QUESTIONS_MN[index];

  const finalize = (allAnswers: any) => {
    onComplete(calculateMbtiType(allAnswers));
  };

  const handleAnswer = (value: number) => {
    setAnswers((current) => ({ ...current, [index]: value }));
    setTimeout(() => {
      if (index < total - 1) {
        setIndex((current) => current + 1);
      } else {
        finalize({ ...answers, [index]: value });
      }
    }, 240);
  };

  const progress = ((index + (answers[index] !== undefined ? 1 : 0)) / total) * 100;

  return (
    <div
      className="morph-in"
      style={{
        minHeight: "calc(100vh - 70px)",
        padding: "40px 24px 80px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: 720 }}>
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
          }}
        >
          ← back
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <div className="eyebrow">MBTI асуулга</div>
          <div className="mono" style={{ fontSize: 11, color: "var(--ink-faint)" }}>
            {index + 1} / {total}
          </div>
        </div>
        <h1 className="display" style={{ fontSize: 32, fontWeight: 500, margin: "0 0 6px", letterSpacing: "-0.02em" }}>
          Discover <em className="display-italic">how you grow</em>
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "0 0 22px" }}>
          Answer 60 prompts honestly. Or{" "}
          <button onClick={onSkip} style={linkStyle}>
            enter your MBTI directly →
          </button>
        </p>

        <div
          style={{
            position: "relative",
            height: 8,
            background: "var(--line-soft)",
            borderRadius: 999,
            overflow: "hidden",
            marginBottom: 36,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: `${progress}%`,
              background: "linear-gradient(90deg, var(--sage-leaf), var(--sage-deep))",
              borderRadius: 999,
              transition: "width .4s cubic-bezier(.2,.8,.2,1)",
            }}
          />
        </div>

        <div
          key={index}
          className="morph-in"
          style={{
            padding: 32,
            borderRadius: 20,
            background: "var(--cream)",
            border: "1px solid var(--line-soft)",
            boxShadow: "var(--shadow-soft)",
          }}
        >
          <div className="mono" style={{ fontSize: 11, color: "var(--ink-faint)", marginBottom: 14, letterSpacing: ".1em" }}>
            АСУУЛТ {index + 1}
          </div>
          <div className="display" style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.35, marginBottom: 28 }}>
            {question.t}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: "var(--ink-faint)", textAlign: "left", flex: 1 }}>
              Зөвшөөрөхгүй
            </span>
            {[-3, -2, -1, 0, 1, 2, 3].map((value) => {
              const selected = answers[index] === value;
              const size = value === 0 ? 26 : Math.abs(value) === 3 ? 44 : Math.abs(value) === 2 ? 38 : 30;
              const color = value < 0 ? "#b56b3d" : value > 0 ? "var(--sage-deep)" : "var(--ink-faint)";

              return (
                <button
                  key={value}
                  onClick={() => handleAnswer(value)}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: "50%",
                    border: `2px solid ${color}`,
                    background: selected ? color : "transparent",
                    cursor: "pointer",
                    padding: 0,
                    transition: "all .2s",
                    flexShrink: 0,
                  }}
                />
              );
            })}
            <span style={{ fontSize: 11, color: "var(--ink-faint)", textAlign: "right", flex: 1 }}>
              Зөвшөөрнө
            </span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, fontSize: 12 }}>
          <button
            onClick={() => setIndex((current) => Math.max(0, current - 1))}
            disabled={index === 0}
            style={{ ...linkStyle, opacity: index === 0 ? 0.3 : 1 }}
          >
            ← previous
          </button>
          <button
            onClick={() => setIndex((current) => Math.min(total - 1, current + 1))}
            disabled={answers[index] === undefined}
            style={{ ...linkStyle, opacity: answers[index] === undefined ? 0.3 : 1 }}
          >
            skip →
          </button>
        </div>
      </div>
    </div>
  );
}
