/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
export function MBTIResult({ type, onContinue }: any) {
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
      <div style={{ textAlign: "center", maxWidth: 480 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>
          your type
        </div>
        <div className="display" style={{ fontSize: 96, fontWeight: 400, letterSpacing: "0.04em", margin: "0 0 14px" }}>
          {type}
        </div>
        <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 0 36px", lineHeight: 1.5 }}>
          Lovely. Nurtura will tune the workspace to how you naturally think.
          Let&apos;s go solve something.
        </p>
        <button onClick={onContinue} className="btn-leaf">
          Open the workspace →
        </button>
      </div>
    </div>
  );
}
