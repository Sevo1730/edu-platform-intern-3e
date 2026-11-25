/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { Tree } from "../tree";

export function DirtPatch({
  stage,
  season,
  onDrop,
  dropFx,
  onClick,
  progress = 0,
  pointsPerStage = 4,
  interactive = true,
  hint,
}: any) {
  const [hover, setHover] = React.useState(false);
  const stageLabel =
    stage === -1
      ? "bare dirt"
      : ["hole dug", "sprout", "sapling", "tree", "blooming", "mastery"][stage];
  const helperText =
    hint || (stage === -1 ? "dig a hole first →" : stage === 0 ? "now plant a seed →" : "drop tools here →");

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 24,
        width: 460,
        height: 420,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        className="wash"
        style={{
          bottom: 20,
          left: 30,
          width: 400,
          height: 280,
          background: "radial-gradient(circle, var(--sage) 0%, transparent 70%)",
          opacity: hover ? 0.35 : 0.2,
          transition: "opacity .4s",
        }}
      />
      <div
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onPointerUp={onDrop}
        onClick={onClick}
        style={{
          position: "absolute",
          bottom: 30,
          left: 30,
          width: 400,
          height: 380,
          pointerEvents: interactive ? "auto" : "none",
          cursor: interactive ? "pointer" : "default",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transition: "transform .4s",
          transform: interactive && hover ? "translateY(-4px)" : "translateY(0)",
        }}
      >
        <Tree stage={stage} season={season} size={340} />
        {interactive && stage > 0 && stage < 5 && (
          <svg
            viewBox="0 0 200 200"
            style={{
              position: "absolute",
              bottom: 0,
              left: "50%",
              transform: "translateX(-50%)",
              width: 240,
              height: 240,
              pointerEvents: "none",
            }}
          >
            <circle cx="100" cy="100" r="94" fill="none" stroke="var(--line)" strokeWidth="1.2" strokeDasharray="2 5" opacity=".5" />
            <circle
              cx="100"
              cy="100"
              r="94"
              fill="none"
              stroke="var(--sage-deep)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={`${(progress / pointsPerStage) * (2 * Math.PI * 94)} ${2 * Math.PI * 94}`}
              transform="rotate(-90 100 100)"
              style={{ transition: "stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)" }}
            />
          </svg>
        )}
        <div
          style={{
            position: "absolute",
            bottom: -6,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <span className="eyebrow" style={{ fontSize: 9 }}>
            {stageLabel}
          </span>
          {interactive && stage > 0 && stage < 5 && (
            <span className="mono" style={{ fontSize: 10, color: "var(--ink-faint)" }}>
              {progress}/{pointsPerStage}
            </span>
          )}
        </div>
        {dropFx && (
          <div style={{ position: "absolute", top: 30, left: "50%", transform: "translateX(-50%)" }}>
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: index * 8 - 8,
                  width: 6,
                  height: 10,
                  borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                  background:
                    dropFx === "water" ? "var(--sky-deep)" : dropFx === "fertilizer" ? "var(--bloom)" : "var(--sage-deep)",
                  animation: `water-drop 1.2s ${index * 0.15}s ease-in`,
                  opacity: 0,
                }}
              />
            ))}
          </div>
        )}
      </div>
      <div
        className="script"
        style={{
          position: "absolute",
          bottom: 380,
          left: 280,
          fontSize: 22,
          color: "var(--ink-soft)",
          transform: "rotate(-4deg)",
          pointerEvents: "none",
          opacity: interactive ? 1 : 0.85,
        }}
      >
        {helperText}
        <svg width="42" height="34" viewBox="0 0 42 34" style={{ display: "block", marginTop: -2, marginLeft: 30 }}>
          <path d="M 2 4 Q 18 8 30 22 M 30 22 L 24 18 M 30 22 L 28 14" stroke="var(--ink-faint)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
