/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { SAGE } from "./workspace-data";

export function HistorySidebar({ items, currentId, onPick, onBack, onNew }: any) {
  const [query, setQuery] = React.useState("");
  const filtered = items.filter(
    (item) =>
      !query ||
      item.t.toLowerCase().includes(query.toLowerCase()) ||
      item.tag.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <aside
      style={{
        width: 300,
        padding: "32px 22px",
        borderRight: "1px solid var(--line-soft)",
        background: "var(--panel-bg)",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <button
        onClick={onBack}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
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
        ← back to garden
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div className="eyebrow">history</div>
        <div className="mono" style={{ fontSize: 10, color: "var(--ink-faint)" }}>
          {items.length} saved
        </div>
      </div>
      <div className="display" style={{ fontSize: 22, fontWeight: 500, marginBottom: 14 }}>
        Your <em className="display-italic">trail</em>
      </div>

      <button
        onClick={onNew}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 12px",
          borderRadius: 12,
          background: "var(--paper)",
          border: "1px dashed var(--line)",
          cursor: "pointer",
          marginBottom: 16,
          color: "var(--ink-soft)",
          fontSize: 12.5,
          fontFamily: "inherit",
          textAlign: "left",
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: SAGE.soft,
            color: "var(--paper)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            lineHeight: 1,
          }}
        >
          +
        </span>
        New problem
      </button>

      <div style={{ position: "relative", marginBottom: 12 }}>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search history…"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "8px 12px 8px 30px",
            border: "1px solid var(--line-soft)",
            background: "var(--paper)",
            borderRadius: 10,
            fontSize: 12.5,
            color: "var(--ink)",
            fontFamily: "inherit",
            outline: "none",
          }}
        />
        <svg width="12" height="12" viewBox="0 0 16 16" style={{ position: "absolute", left: 11, top: 11, opacity: 0.5 }}>
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <line x1="10.5" y1="10.5" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      <div style={{ position: "relative", flex: 1 }}>
        <div
          style={{
            position: "absolute",
            left: 7,
            top: 6,
            bottom: 6,
            width: 0,
            borderLeft: "1.5px dashed var(--line)",
          }}
        />
        {filtered.map((item) => {
          const active = item.id === currentId;

          return (
            <button
              key={item.id}
              onClick={() => onPick(item.id)}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                position: "relative",
                paddingLeft: 28,
                paddingRight: 10,
                paddingTop: 10,
                paddingBottom: 10,
                marginBottom: 4,
                background: active ? "var(--cream)" : "transparent",
                border: "none",
                borderRadius: 10,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 14,
                  width: 14,
                  height: 14,
                  borderRadius: "40% 60% 40% 60%",
                  background: active ? SAGE.accent : SAGE.soft,
                  border: `1.5px solid ${active ? SAGE.accent : SAGE.soft}`,
                  transform: active ? "rotate(15deg) scale(1.1)" : "rotate(15deg)",
                  transition: "all .25s",
                }}
              />
              <div style={{ fontSize: 13, fontWeight: active ? 600 : 500, color: "var(--ink)" }}>{item.t}</div>
              <div
                style={{
                  fontSize: 10.5,
                  color: "var(--ink-faint)",
                  marginTop: 2,
                  display: "flex",
                  gap: 8,
                }}
              >
                <span>{item.tag}</span>
                <span>·</span>
                <span>{item.d}</span>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div
            style={{
              paddingLeft: 28,
              fontSize: 12,
              color: "var(--ink-faint)",
              fontStyle: "italic",
              lineHeight: 1.6,
            }}
          >
            {items.length === 0
              ? "No saved problems yet. Solve one and your trail will grow here."
              : "No matches."}
          </div>
        )}
      </div>
    </aside>
  );
}
