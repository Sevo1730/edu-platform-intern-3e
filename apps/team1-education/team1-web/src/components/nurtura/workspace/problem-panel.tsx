/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { chipButtonStyle } from "./workspace-data";

export function ProblemPanel({
  current,
  history,
  problem,
  solving,
  activeImage,
  imageAttachment,
  imageError,
  practiceChoices,
  selectedChoiceId,
  isCorrectChoice,
  showRightPanel,
  hideChoices,
  onProblemChange,
  onSelectHistory,
  onNew,
  onStart,
  onOpenImagePicker,
  onRemoveImage,
  onImageChange,
  onSelectPracticeChoice,
  onCheckPracticeAnswer,
}: any) {
  return (
    <div>
      <div
        style={{
          padding: 20,
          borderRadius: 16,
          background: "var(--cream)",
          border: "1px solid var(--line-soft)",
        }}
      >
        <div className="eyebrow" style={{ marginBottom: 10 }}>
          {current ? "the problem" : "Drop a problem"}
        </div>

        {activeImage && (
          <div
            style={{
              marginBottom: 18,
              padding: 12,
              borderRadius: 14,
              background: "var(--paper)",
              border: "1px solid var(--line-soft)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <img
                src={activeImage.dataUrl}
                alt={activeImage.name || "Uploaded math problem"}
                style={{
                  width: 96,
                  height: 96,
                  objectFit: "cover",
                  borderRadius: 12,
                  border: "1px solid var(--line-soft)",
                  background: "var(--cream)",
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  uploaded image
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--ink)",
                    marginBottom: 4,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {activeImage.name}
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: "var(--ink-faint)",
                  }}
                >
                  {Math.max(
                    0.1,
                    Math.round((activeImage.size / 1024 / 1024) * 10) / 10,
                  )}{" "}
                  MB
                </div>
              </div>
              {!current && (
                <button
                  onClick={onRemoveImage}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--ink-faint)",
                    cursor: "pointer",
                    fontSize: 18,
                    lineHeight: 1,
                    padding: 4,
                  }}
                  aria-label="Remove uploaded image"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        )}

        {activeImage && !current && (
          <div style={{ marginBottom: 10 }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              additional context
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--ink-faint)",
              }}
            >
              Add any extra note about the uploaded problem, like what part is
              confusing or what you want explained first.
            </div>
          </div>
        )}

        <div
          style={{
            padding: activeImage ? "14px 16px" : 0,
            borderRadius: activeImage ? 14 : 0,
            background: activeImage ? "var(--paper)" : "transparent",
            border: activeImage ? "1px solid var(--line-soft)" : "none",
          }}
        >
          <textarea
            value={problem}
            onChange={(event) => onProblemChange(event.target.value)}
            disabled={!!current}
            placeholder={
              activeImage
                ? 'For example: "Please read the handwritten equation and explain only step 2."'
                : "Paste an equation, a question, or describe what you're stuck on…"
            }
            style={{
              width: "100%",
              boxSizing: "border-box",
              minHeight: activeImage ? 92 : 100,
              border: "none",
              resize: "vertical",
              outline: "none",
              background: "transparent",
              fontSize: 16,
              fontFamily: "var(--font-mono)",
              color: "var(--ink)",
              padding: 0,
            }}
          />
        </div>

        {imageError && (
          <div
            style={{
              marginTop: 12,
              fontSize: 12,
              color: "#b56b5a",
            }}
          >
            {imageError}
          </div>
        )}

        {!hideChoices && current?.questionType === "multiple-choice" &&
          practiceChoices.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                Choose one answer
              </div>
              <div
                style={{
                  display: "grid",
                  gap: 10,
                }}
              >
                {practiceChoices.map((choice: any) => {
                  const isSelected = selectedChoiceId === choice.id;
                  const isCorrect =
                    current.quizUnlocked &&
                    current.correctChoice === choice.id;
                  const isWrongSelected =
                    current.quizUnlocked &&
                    isSelected &&
                    current.correctChoice !== choice.id;

                  return (
                    <button
                      key={choice.id}
                      onClick={() => onSelectPracticeChoice(choice.id)}
                      disabled={current.quizUnlocked}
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
                        cursor: current.quizUnlocked ? "default" : "pointer",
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
                      <div
                        style={{
                          fontSize: 14,
                          lineHeight: 1.55,
                        }}
                      >
                        {choice.text}
                      </div>
                    </button>
                  );
                })}
              </div>

              {!current.quizUnlocked && (
                <button
                  onClick={onCheckPracticeAnswer}
                  disabled={!selectedChoiceId}
                  className="btn-leaf"
                  style={{
                    marginTop: 14,
                    padding: "10px 16px",
                    fontSize: 13,
                    opacity: selectedChoiceId ? 1 : 0.5,
                    cursor: selectedChoiceId ? "pointer" : "not-allowed",
                  }}
                >
                  Check answer
                </button>
              )}

              {current.quizUnlocked && (
                <div
                  style={{
                    marginTop: 14,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: `1px solid ${
                      isCorrectChoice
                        ? "rgba(168, 210, 154, 0.8)"
                        : "rgba(210, 136, 120, 0.8)"
                    }`,
                    background: isCorrectChoice
                      ? "rgba(168, 210, 154, 0.1)"
                      : "rgba(210, 136, 120, 0.1)",
                    color: "var(--ink-soft)",
                    fontSize: 13,
                    lineHeight: 1.55,
                  }}
                >
                  {isCorrectChoice
                    ? `Correct. ${current.correctChoice} was the best answer.`
                    : `Not quite. The best answer was ${current.correctChoice}.`}
                </div>
              )}
            </div>
          )}

        {!current && (
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 16,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <input
              ref={onImageChange.ref}
              type="file"
              accept="image/*"
              onChange={onImageChange.handler}
              style={{ display: "none" }}
            />
            <button onClick={onOpenImagePicker} style={chipButtonStyle}>
              <span>📷</span>{" "}
              {imageAttachment ? "Change image" : "Upload image"}
            </button>
            <div style={{ flex: 1 }} />
            <button
              onClick={onStart}
              disabled={solving || (!problem.trim() && !imageAttachment)}
              className="btn-leaf"
              style={{
                padding: "10px 18px",
                fontSize: 13,
                opacity:
                  solving || (!problem.trim() && !imageAttachment) ? 0.5 : 1,
                cursor:
                  solving || (!problem.trim() && !imageAttachment)
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {solving ? "…thinking" : "Nurture this problem →"}
            </button>
          </div>
        )}

        {current && (
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 16,
              alignItems: "center",
            }}
          >
            <button
              onClick={onNew}
              className="btn-leaf ghost"
              style={{ padding: "8px 14px", fontSize: 12.5 }}
            >
              + New problem
            </button>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
              viewing from history
            </span>
          </div>
        )}
      </div>

      {!showRightPanel && (
        <div style={{ marginTop: 24 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            recent
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: 10,
            }}
          >
            {history.slice(0, 4).map((item: any) => (
              <button
                key={item.id}
                onClick={() => onSelectHistory(item.id)}
                style={{
                  textAlign: "left",
                  padding: "14px 14px",
                  background: "var(--paper)",
                  border: "1px solid var(--line-soft)",
                  borderRadius: 12,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <div
                  className="eyebrow"
                  style={{ fontSize: 9, marginBottom: 6 }}
                >
                  {item.tag}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--ink)",
                    marginBottom: 4,
                  }}
                >
                  {item.t}
                </div>
                <div
                  style={{ fontSize: 11, color: "var(--ink-faint)" }}
                >
                  {item.d}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
