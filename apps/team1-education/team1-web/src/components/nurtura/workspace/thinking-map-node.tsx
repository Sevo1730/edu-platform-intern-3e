/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { SAGE } from "./workspace-data";

export function ThinkingMapNode({ phase, label, content, active, done, last }: any) {
  const dot = done ? SAGE.accent : active ? SAGE.accent : "var(--line)";

  return (
    <div
      style={{
        position: "relative",
        paddingLeft: 56,
        marginBottom: 20,
        opacity: active || done ? 1 : 0.35,
        transition: "opacity .5s",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 4,
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: done ? dot : "var(--paper)",
          border: `2px solid ${dot}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background .3s, border-color .3s",
          boxShadow: active && !done ? `0 0 0 4px ${SAGE.accent}22` : "none",
          animation: active && !done ? "seed-pulse 1.6s ease-in-out infinite" : "none",
        }}
      >
        {done && (
          <svg width="11" height="11" viewBox="0 0 12 12">
            <path
              d="M2 6 L5 9 L10 3"
              stroke="var(--cream)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
      {!last && (
        <svg
          style={{
            position: "absolute",
            left: 28,
            top: 22,
            width: 4,
            height: "calc(100% + 4px)",
            overflow: "visible",
          }}
        >
          <path
            d="M 0 0 Q 0 20 0 100"
            stroke={done ? SAGE.accent : "var(--line)"}
            strokeWidth="1.4"
            fill="none"
            strokeDasharray={done ? "0" : "3 4"}
          />
        </svg>
      )}
      <div style={{ paddingTop: 1 }}>
        <div className="eyebrow" style={{ marginBottom: 6, fontSize: 9.5 }}>
          {phase}
        </div>
        <div className="display" style={{ fontSize: 19, fontWeight: 500, marginBottom: 8 }}>
          {label}
        </div>
        {(active || done) && (
          <div
            className="morph-in"
            style={{
              padding: 14,
              borderRadius: 12,
              background: "var(--cream)",
              border: "1px solid var(--line-soft)",
              fontSize: 13.5,
              lineHeight: 1.55,
              color: "var(--ink-soft)",
              fontFamily: phase === "solve" ? "var(--font-mono)" : "var(--font-body)",
              whiteSpace: "pre-wrap",
            }}
          >
            {content}
            {active && !done && (
              <span
                style={{
                  display: "inline-block",
                  width: 6,
                  height: 14,
                  background: SAGE.accent,
                  marginLeft: 3,
                  verticalAlign: "middle",
                  animation: "type-cursor 1s infinite",
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
