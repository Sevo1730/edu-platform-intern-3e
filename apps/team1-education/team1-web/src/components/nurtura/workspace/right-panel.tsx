/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { ThinkingMapNode } from "./thinking-map-node";
import { LEARNING_MODE_LABELS } from "./workspace-data";

export function RightPanel({
  agent,
  current,
  steps,
  phase,
  done,
  isLockedQuiz,
  selectedChoiceId,
  selectedMode,
  recommendedMode,
  selectedLearningText,
  generatingVideo,
  videoStatus,
  videoProgress,
  videoUrl,
  showContinueButton,
  showFinishButton,
  generatingPractice,
  followUpError,
  onSelectMode,
  onGenerateVideo,
  onNext,
  onFinish,
}: any) {
  return (
    <div className="morph-in" key={current?.id || "live"}>
      {isLockedQuiz ? (
        <>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Practice quiz
          </div>
          <div
            style={{
              padding: 18,
              borderRadius: 16,
              background: "var(--cream)",
              border: "1px solid var(--line-soft)",
            }}
          >
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              Test mode
            </div>
            <div
              style={{
                fontSize: 14,
                color: "var(--ink-soft)",
                lineHeight: 1.7,
              }}
            >
              This follow-up problem is meant to feel like a mini test. Pick
              the best answer on the left first. After that, the full
              breakdown and solution will unlock here.
            </div>
            {selectedChoiceId && (
              <div
                style={{
                  marginTop: 14,
                  fontSize: 12.5,
                  color: "var(--ink-faint)",
                }}
              >
                Selected answer: {selectedChoiceId}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Thinking map
          </div>
          {current?.recommendedMode && (
            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: "var(--cream)",
                border: "1px solid var(--line-soft)",
                marginBottom: 18,
              }}
            >
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                Best format for {agent || "INFJ"}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  marginBottom: 12,
                }}
              >
                {Object.keys(LEARNING_MODE_LABELS).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      if (mode === "video") onGenerateVideo();
                      else onSelectMode(mode);
                    }}
                    style={{
                      border:
                        selectedMode === mode
                          ? "2px solid var(--sage-deep)"
                          : "1px solid var(--line-soft)",
                      background:
                        selectedMode === mode
                          ? "rgba(125,156,108,.12)"
                          : "var(--paper)",
                      color: "var(--ink)",
                      borderRadius: 999,
                      padding: "7px 12px",
                      cursor: "pointer",
                      fontSize: 12,
                      fontFamily: "inherit",
                    }}
                  >
                    {LEARNING_MODE_LABELS[mode as keyof typeof LEARNING_MODE_LABELS]}
                    {mode === recommendedMode ? " ✓" : ""}
                  </button>
                ))}
              </div>

              {current.recommendedReason && (
                <p
                  style={{
                    fontSize: 12.5,
                    color: "var(--ink-faint)",
                    margin: "0 0 10px",
                  }}
                >
                  {current.recommendedReason}
                </p>
              )}

              <div
                style={{
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: "var(--ink-soft)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {selectedLearningText}
              </div>

              {selectedMode === "video" && (
                <div style={{ marginTop: 14 }}>
                  {generatingVideo && (
                    <div
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: "var(--paper)",
                        border: "1px solid var(--line-soft)",
                        fontSize: 13,
                        color: "var(--ink-soft)",
                      }}
                    >
                      Видео үүсгэж байна... {videoStatus}
                      {videoProgress ? ` (${Math.round(videoProgress)}%)` : ""}
                    </div>
                  )}

                  {!generatingVideo && videoUrl && (
                    <video
                      src={videoUrl}
                      controls
                      style={{
                        width: "100%",
                        borderRadius: 14,
                        border: "1px solid var(--line-soft)",
                        background: "black",
                      }}
                    />
                  )}

                  {!generatingVideo && !videoUrl && (
                    <button
                      onClick={onGenerateVideo}
                      className="btn-leaf"
                      style={{
                        marginTop: 8,
                        padding: "9px 14px",
                        fontSize: 13,
                      }}
                    >
                      Generate video →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {steps.map((step: any, index: number) => (
            <ThinkingMapNode
              key={index}
              phase={step.phase}
              label={step.label}
              content={step.content}
              active={phase >= index}
              done={done.includes(index)}
              last={index === steps.length - 1}
            />
          ))}

          {showContinueButton && (
            <div
              style={{
                marginTop: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: showFinishButton ? "space-between" : "flex-end",
                gap: 12,
              }}
            >
              <div style={{ minHeight: 18, flex: 1 }}>
                {followUpError && (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "#c98f7d",
                    }}
                  >
                    {followUpError}
                  </div>
                )}
              </div>
              <button
                onClick={onNext}
                disabled={generatingPractice}
                className="btn-leaf"
                style={{
                  padding: "10px 18px",
                  fontSize: 13,
                  opacity: generatingPractice ? 0.65 : 1,
                  cursor: generatingPractice ? "wait" : "pointer",
                }}
              >
                {generatingPractice ? "Generating…" : "Next →"}
              </button>
              {showFinishButton && (
                <button
                  onClick={onFinish}
                  className="btn-leaf ghost"
                  style={{
                    padding: "10px 18px",
                    fontSize: 13,
                    whiteSpace: "nowrap",
                  }}
                >
                  Finish
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
