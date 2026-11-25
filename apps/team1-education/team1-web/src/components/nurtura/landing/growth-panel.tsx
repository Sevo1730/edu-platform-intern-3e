/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { GrowthIcon } from "../tree";

export function GrowthPanel({
  onDrag,
  dragging,
  completed,
  tools: toolMap,
  disabled = false,
  highlightToolId = null,
  callout = null,
  onLockedAction,
}: any) {
  const order = ["seed", "shovel", "water", "sun", "mulch", "song", "compost", "prune"];
  const tools = order.map((id) => ({ id, ...(toolMap?.[id] || { label: id, desc: "" }) }));

  return (
    <aside
      style={{
        position: "fixed",
        top: "50%",
        left: 24,
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: 14,
        borderRadius: 24,
        background: "var(--panel-bg)",
        backdropFilter: "blur(14px) saturate(140%)",
        WebkitBackdropFilter: "blur(14px) saturate(140%)",
        border: "1px solid rgba(255,255,255,.5)",
        boxShadow: "var(--shadow-soft)",
        zIndex: 40,
      }}
    >
      <div className="eyebrow" style={{ padding: "6px 8px 4px", fontSize: 9 }}>
        tools
      </div>
      {tools.map((tool) => (
        <button
          key={tool.id}
          type="button"
          onPointerDown={(event) => {
            if (disabled) {
              onLockedAction?.();
              return;
            }

            onDrag?.(tool.id, event);
          }}
          title={tool.desc}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            width: 56,
            padding: "10px 6px",
            background:
              dragging === tool.id
                ? "var(--tool-active)"
                : highlightToolId === tool.id
                  ? "rgba(182, 203, 161, 0.22)"
                  : "transparent",
            border: "none",
            borderRadius: 14,
            cursor: disabled ? "not-allowed" : "grab",
            fontFamily: "var(--font-body)",
            fontSize: 10,
            color: "var(--ink-soft)",
            transition: "background .15s, transform .15s",
            position: "relative",
            opacity: disabled ? 0.6 : 1,
            animation: highlightToolId === tool.id ? "seed-pulse 1.6s ease-in-out infinite" : "none",
          }}
          onMouseEnter={(event) => {
            if (disabled) return;
            event.currentTarget.style.background = "var(--tool-hover)";
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.background =
              dragging === tool.id
                ? "var(--tool-active)"
                : highlightToolId === tool.id
                  ? "rgba(182, 203, 161, 0.22)"
                  : "transparent";
          }}
        >
          <GrowthIcon kind={tool.id} size={28} />
          <span>{tool.label}</span>
          {callout && highlightToolId === tool.id ? (
            <div
              style={{
                position: "absolute",
                left: "calc(100% + 12px)",
                top: "50%",
                transform: "translateY(-50%)",
                width: 170,
                padding: "10px 12px",
                borderRadius: 16,
                background: "var(--cream)",
                border: "1px solid var(--line)",
                boxShadow: "var(--shadow-soft)",
                color: "var(--ink)",
                fontSize: 11,
                lineHeight: 1.4,
                textAlign: "left",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: -8,
                  top: "50%",
                  width: 16,
                  height: 16,
                  background: "var(--cream)",
                  borderLeft: "1px solid var(--line)",
                  borderBottom: "1px solid var(--line)",
                  transform: "translateY(-50%) rotate(45deg)",
                }}
              />
              {callout}
            </div>
          ) : null}
          {completed && completed[tool.id] > 0 && (
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                background: "var(--bloom)",
                color: "white",
                fontSize: 9,
                fontWeight: 600,
                borderRadius: 10,
                padding: "1px 5px",
                minWidth: 14,
                textAlign: "center",
              }}
            >
              {completed[tool.id]}
            </span>
          )}
        </button>
      ))}
    </aside>
  );
}
