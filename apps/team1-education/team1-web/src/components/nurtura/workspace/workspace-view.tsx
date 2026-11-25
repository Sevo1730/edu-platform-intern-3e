/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import React from "react";

import { HistorySidebar } from "./history-sidebar";
import { ProblemPanel } from "./problem-panel";
import { RightPanel } from "./right-panel";
import { useWorkspaceController } from "./use-workspace-controller";

export function Workspace({ agent, historyScope, onBack, onComplete }) {
  const {
    current,
    showRightPanel,
    headerTag,
    headerTitle,
    headerStamp,
    historySidebarProps,
    problemPanelProps,
    rightPanelProps,
  } = useWorkspaceController({ agent, historyScope, onBack, onComplete });

  return (
    <div
      className="morph-in"
      style={{
        display: "flex",
        height: "calc(100vh - 70px)",
        background: "var(--paper)",
      }}
    >
      <HistorySidebar {...historySidebarProps} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "24px 40px 20px",
            borderBottom: "1px solid var(--line-soft)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div>
            <div className="eyebrow">{headerTag}</div>
            <div className="display" style={{ fontSize: 26, fontWeight: 500 }}>
              {headerTitle ? (
                <>{headerTitle}</>
              ) : (
                <>
                  <em className="display-italic">Nurture</em> understanding
                </>
              )}
            </div>
          </div>

          {current && (
            <div style={{ fontSize: 12, color: "var(--ink-faint)" }}>
              <span className="mono">{headerStamp}</span>
            </div>
          )}
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "32px 48px 40px",
            display: "flex",
            flexDirection: "column",
            gap: 32,
            maxWidth: 1200,
            width: "100%",
            margin: "0 auto",
            boxSizing: "border-box",
          }}
        >
          <ProblemPanel {...problemPanelProps} hideChoices={showRightPanel} />
          {showRightPanel && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 32,
              }}
            >
              <RightPanel {...rightPanelProps} />
              {problemPanelProps.current?.questionType === "multiple-choice" &&
                problemPanelProps.practiceChoices?.length > 0 && (
                  <div>
                    <div className="eyebrow" style={{ marginBottom: 10 }}>
                      Choose one answer
                    </div>
                    <div style={{ display: "grid", gap: 10 }}>
                      {problemPanelProps.practiceChoices.map((choice: any) => {
                        const isSelected = problemPanelProps.selectedChoiceId === choice.id;
                        const isCorrect =
                          problemPanelProps.current.quizUnlocked &&
                          problemPanelProps.current.correctChoice === choice.id;
                        const isWrongSelected =
                          problemPanelProps.current.quizUnlocked &&
                          isSelected &&
                          problemPanelProps.current.correctChoice !== choice.id;
                        return (
                          <button
                            key={choice.id}
                            onClick={() => problemPanelProps.onSelectPracticeChoice(choice.id)}
                            disabled={problemPanelProps.current.quizUnlocked}
                            style={{
                              textAlign: "left",
                              padding: "13px 14px",
                              borderRadius: 14,
                              border: isCorrect
                                ? "1px solid rgba(168, 210, 154, 0.9)"
                                : isWrongSelected
                                  ? "1px solid rgba(210, 136, 120, 0.9)"
                                  : isSelected
                                    ? "1px solid var(--sage-deep)"
                                    : "1px solid var(--line-soft)",
                              background: isCorrect
                                ? "rgba(168, 210, 154, 0.12)"
                                : isWrongSelected
                                  ? "rgba(210, 136, 120, 0.12)"
                                  : isSelected
                                    ? "rgba(125,156,108,.12)"
                                    : "var(--paper)",
                              color: "var(--ink)",
                              cursor: problemPanelProps.current.quizUnlocked ? "default" : "pointer",
                              fontFamily: "inherit",
                              transition: "border-color .2s, background .2s",
                            }}
                          >
                            <div
                              style={{
                                fontSize: 11,
                                color: "var(--ink-faint)",
                                marginBottom: 6,
                                letterSpacing: "0.16em",
                                textTransform: "uppercase",
                              }}
                            >
                              {choice.id}
                            </div>
                            <div style={{ fontSize: 14, lineHeight: 1.55 }}>
                              {choice.text}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {!problemPanelProps.current.quizUnlocked && (
                      <button
                        onClick={problemPanelProps.onCheckPracticeAnswer}
                        disabled={!problemPanelProps.selectedChoiceId}
                        className="btn-leaf"
                        style={{
                          marginTop: 14,
                          padding: "10px 16px",
                          fontSize: 13,
                          opacity: problemPanelProps.selectedChoiceId ? 1 : 0.5,
                          cursor: problemPanelProps.selectedChoiceId ? "pointer" : "not-allowed",
                        }}
                      >
                        Check answer
                      </button>
                    )}
                    {problemPanelProps.current.quizUnlocked && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: "12px 14px",
                          borderRadius: 12,
                          border: `1px solid ${problemPanelProps.isCorrectChoice ? "rgba(168, 210, 154, 0.8)" : "rgba(210, 136, 120, 0.8)"}`,
                          background: problemPanelProps.isCorrectChoice
                            ? "rgba(168, 210, 154, 0.1)"
                            : "rgba(210, 136, 120, 0.1)",
                          color: "var(--ink-soft)",
                          fontSize: 13,
                          lineHeight: 1.55,
                        }}
                      >
                        {problemPanelProps.isCorrectChoice
                          ? `Correct. ${problemPanelProps.current.correctChoice} was the best answer.`
                          : `Not quite. The best answer was ${problemPanelProps.current.correctChoice}.`}
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
