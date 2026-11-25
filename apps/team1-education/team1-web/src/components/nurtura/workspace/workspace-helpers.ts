/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck

const HISTORY_DATE_FORMATTER = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

const PRACTICE_PHASES_WITH_ANSWER = new Set(["solve", "check"]);
const SIMPLE_NUMBER_PATTERN = /^-?\d+(?:[.,]\d+)?$/;

const formatRelativeUnit = (value, unit) =>
  HISTORY_DATE_FORMATTER.format(Math.trunc(value), unit);

const normalizeComparableText = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const escapeRegExp = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeChoiceId = (value, fallbackId) =>
  String(value || fallbackId || "A")
    .trim()
    .slice(0, 1)
    .toUpperCase();

const normalizeChoiceText = (value) => String(value || "").trim();

const normalizeNumericText = (value = "") =>
  String(value).replace(/,/g, "").trim();

const buildPracticeEvidenceText = ({ steps, learningModes }) =>
  [
    learningModes?.text,
    ...(Array.isArray(steps)
      ? steps
          .filter((step) => PRACTICE_PHASES_WITH_ANSWER.has(step?.phase))
          .map((step) => step?.content)
      : []),
  ]
    .filter(Boolean)
    .join("\n");

const scoreChoiceAgainstEvidence = (choice, evidenceText) => {
  if (!evidenceText) return 0;

  let score = 0;
  const comparableEvidence = normalizeComparableText(evidenceText);
  const choiceText = normalizeChoiceText(choice?.text);
  const comparableChoiceText = normalizeComparableText(choiceText);

  if (comparableChoiceText && comparableEvidence.includes(comparableChoiceText)) {
    score += 4;
  }

  const numericChoice = normalizeNumericText(choiceText);

  if (SIMPLE_NUMBER_PATTERN.test(numericChoice)) {
    const numericEvidence = normalizeNumericText(evidenceText);
    const numericPattern = new RegExp(
      `(^|[^\\d.-])${escapeRegExp(numericChoice)}([^\\d.]|$)`,
      "g",
    );

    if (numericPattern.test(numericEvidence)) {
      score += 6;
    }
  }

  return score;
};

export const resolvePracticeCorrectChoice = ({
  choices = [],
  correctChoice,
  steps,
  learningModes,
}) => {
  const normalizedChoices = normalizePracticeChoices(choices);

  if (!normalizedChoices.length) {
    return "A";
  }

  const providedValue = String(correctChoice || "").trim();
  const providedId = normalizeChoiceId(providedValue, normalizedChoices[0].id);
  const providedMatch =
    normalizedChoices.find((choice) => choice.id === providedId) ||
    normalizedChoices.find(
      (choice) =>
        normalizeComparableText(choice.text) ===
        normalizeComparableText(providedValue),
    );

  const evidenceText = buildPracticeEvidenceText({ steps, learningModes });

  if (!evidenceText) {
    return providedMatch?.id || normalizedChoices[0].id;
  }

  const scoredChoices = normalizedChoices
    .map((choice) => ({
      id: choice.id,
      score: scoreChoiceAgainstEvidence(choice, evidenceText),
    }))
    .sort((left, right) => right.score - left.score);

  const topChoice = scoredChoices[0];
  const nextChoice = scoredChoices[1];

  if (
    topChoice &&
    topChoice.score > 0 &&
    (!nextChoice || topChoice.score > nextChoice.score)
  ) {
    return topChoice.id;
  }

  return providedMatch?.id || normalizedChoices[0].id;
};

export const formatHistoryDate = (createdAt) => {
  if (!createdAt) return "just now";

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "just now";
  }

  const diffMs = date.getTime() - Date.now();
  const absDiffMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;

  if (absDiffMs < minute) return "just now";
  if (absDiffMs < hour) return formatRelativeUnit(diffMs / minute, "minute");
  if (absDiffMs < day) return formatRelativeUnit(diffMs / hour, "hour");
  if (absDiffMs < week) return formatRelativeUnit(diffMs / day, "day");

  return formatRelativeUnit(diffMs / week, "week");
};

const createHistoryMeta = () => {
  const createdAt = new Date().toISOString();

  return {
    id: "h" + Date.now(),
    createdAt,
    d: formatHistoryDate(createdAt),
  };
};

export const rehydrateHistoryItems = (items = []) =>
  items.map((item) => {
    const createdAt = item.createdAt || new Date().toISOString();
    const choices =
      item?.questionType === "multiple-choice"
        ? normalizePracticeChoices(item.choices || [])
        : item.choices;
    const correctChoice =
      item?.questionType === "multiple-choice"
        ? resolvePracticeCorrectChoice({
            choices,
            correctChoice: item.correctChoice,
            steps: item.steps,
            learningModes: item.learningModes,
          })
        : item.correctChoice;

    return {
      ...item,
      choices,
      correctChoice,
      createdAt,
      d: formatHistoryDate(createdAt),
    };
  });

export const normalizePracticeChoices = (choices = []) =>
  choices
    .map((choice, index) => {
      const fallbackId = String.fromCharCode(65 + index);

      if (typeof choice === "string") {
        return {
          id: normalizeChoiceId(fallbackId, fallbackId),
          text: choice.trim(),
        };
      }

      return {
        id: normalizeChoiceId(choice?.id, fallbackId),
        text: normalizeChoiceText(
          choice?.text || choice?.content || choice?.label || "",
        ),
      };
    })
    .filter((choice) => choice.text);

const buildProblemText = (problem, imageAttachment) =>
  problem ||
  `Solve the problem shown in the uploaded image (${imageAttachment?.name || "attachment"}).`;

const buildProblemTitle = (data, problem, imageAttachment) =>
  data.title ||
  problem.split("\n")[0].slice(0, 38) ||
  imageAttachment?.name?.replace(/\.[^.]+$/, "").slice(0, 38) ||
  "Image problem";

export const buildSolvedHistoryItem = ({
  data,
  problem,
  imageAttachment,
}) => ({
  ...createHistoryMeta(),
  t: buildProblemTitle(data, problem, imageAttachment),
  tag: data.tag || data.recommendedMode || "New",
  problem: buildProblemText(problem, imageAttachment),
  imageAttachment: imageAttachment || null,
  recommendedMode: data.recommendedMode || "text",
  recommendedReason: data.recommendedReason || "",
  learningModes: data.learningModes || {},
  steps: data.steps || [],
});

export const buildErrorHistoryItem = ({
  message,
  problem,
  imageAttachment,
}) => ({
  ...createHistoryMeta(),
  t:
    problem.split("\n")[0].slice(0, 38) ||
    imageAttachment?.name?.replace(/\.[^.]+$/, "").slice(0, 38) ||
    "Image problem",
  tag: "Error",
  problem: buildProblemText(problem, imageAttachment),
  imageAttachment: imageAttachment || null,
  steps: [
    {
      phase: "error",
      label: "Could not solve",
      content: message,
    },
  ],
});

export const buildPracticeHistoryItem = ({ data, current, choices }) => ({
  ...createHistoryMeta(),
  t: data.title || current.t || "Practice problem",
  tag: data.tag || current.tag || "Practice",
  problem: data.problem || current.problem,
  isPracticeGenerated: true,
  imageAttachment: null,
  recommendedMode: data.recommendedMode || current.recommendedMode || "text",
  recommendedReason: data.recommendedReason || "",
  learningModes: data.learningModes || {},
  questionType: "multiple-choice",
  choices: normalizePracticeChoices(choices),
  correctChoice: resolvePracticeCorrectChoice({
    choices,
    correctChoice: data.correctChoice,
    steps: data.steps,
    learningModes: data.learningModes,
  }),
  studentChoice: "",
  quizUnlocked: false,
  steps: data.steps || [],
});

export const createCompletedStepIndexes = (steps = []) =>
  steps.map((_, index) => index);

export const getSelectedLearningText = ({
  learningModes,
  selectedMode,
  recommendedMode,
}) => learningModes[selectedMode] || learningModes[recommendedMode] || "";
