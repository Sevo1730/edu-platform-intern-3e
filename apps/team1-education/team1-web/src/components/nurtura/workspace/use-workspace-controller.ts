/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import React from "react";

import { readFileAsDataUrl } from "./workspace-data";
import {
  buildErrorHistoryItem,
  buildPracticeHistoryItem,
  buildSolvedHistoryItem,
  createCompletedStepIndexes,
  rehydrateHistoryItems,
  getSelectedLearningText,
  normalizePracticeChoices,
} from "./workspace-helpers";

const HISTORY_STORAGE_PREFIX = "nurtura-history";
const MAX_HISTORY_ITEMS = 24;

const getHistoryStorageKey = (scope) =>
  `${HISTORY_STORAGE_PREFIX}:${scope || "local"}`;

const readStoredHistory = (scope) => {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(getHistoryStorageKey(scope));

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? rehydrateHistoryItems(parsed) : [];
  } catch {
    return [];
  }
};

const trimHistoryItems = (items) => items.slice(0, MAX_HISTORY_ITEMS);

const persistHistory = (scope, items) => {
  if (typeof window === "undefined") return;

  const nextItems = trimHistoryItems(items);

  try {
    window.localStorage.setItem(
      getHistoryStorageKey(scope),
      JSON.stringify(nextItems),
    );
  } catch {
    const compactItems = nextItems.map((item) => ({
      ...item,
      imageAttachment: null,
    }));

    try {
      window.localStorage.setItem(
        getHistoryStorageKey(scope),
        JSON.stringify(compactItems),
      );
    } catch {
      // Ignore localStorage quota issues and keep the in-memory history.
    }
  }
};

export function useWorkspaceController({
  agent,
  onBack,
  onComplete,
  historyScope,
}) {
  const [history, setHistory] = React.useState([]);
  const [currentId, setCurrentId] = React.useState(null);
  const [problem, setProblem] = React.useState("");
  const [imageAttachment, setImageAttachment] = React.useState(null);
  const [imageError, setImageError] = React.useState("");
  const [followUpError, setFollowUpError] = React.useState("");
  const [solving, setSolving] = React.useState(false);
  const [phase, setPhase] = React.useState(-1);
  const [done, setDone] = React.useState([]);
  const [readyToContinue, setReadyToContinue] = React.useState(false);
  const [generatingPractice, setGeneratingPractice] = React.useState(false);
  const [selectedMode, setSelectedMode] = React.useState("text");
  const [videoUrl, setVideoUrl] = React.useState("");
  const [videoStatus, setVideoStatus] = React.useState("");
  const [videoProgress, setVideoProgress] = React.useState(0);
  const [generatingVideo, setGeneratingVideo] = React.useState(false);
  const [historyLoaded, setHistoryLoaded] = React.useState(false);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    const storedHistory = readStoredHistory(historyScope);

    setHistoryLoaded(false);
    setHistory(storedHistory);
    setCurrentId((current) =>
      current && storedHistory.some((item) => item.id === current)
        ? current
        : null,
    );
    setHistoryLoaded(true);
  }, [historyScope]);

  React.useEffect(() => {
    if (!historyLoaded) return;

    persistHistory(historyScope, history);
  }, [history, historyLoaded, historyScope]);

  const current = React.useMemo(
    () => (currentId ? history.find((item) => item.id === currentId) : null),
    [currentId, history],
  );

  const steps = current?.steps || [];
  const learningModes = current?.learningModes || {};
  const recommendedMode = current?.recommendedMode || "text";
  const selectedLearningText = getSelectedLearningText({
    learningModes,
    selectedMode,
    recommendedMode,
  });
  const activeImage = current?.imageAttachment || imageAttachment;
  const practiceChoices = current?.choices || [];
  const isLockedQuiz =
    current?.questionType === "multiple-choice" && !current?.quizUnlocked;
  const showRightPanel = solving || isLockedQuiz;
  const selectedChoiceId = current?.studentChoice || "";
  const isCorrectChoice =
    current?.quizUnlocked &&
    current?.correctChoice &&
    current.studentChoice === current.correctChoice;
  const isPracticeGenerated = Boolean(current?.isPracticeGenerated);
  const hasPracticeStep = steps.some((step) => step.phase === "practice");
  const showContinueButton =
    readyToContinue ||
    (Boolean(current) &&
      hasPracticeStep &&
      (current?.questionType !== "multiple-choice" || current?.quizUnlocked));

  const resetComposer = React.useCallback(() => {
    setProblem("");
    setSolving(false);
    setPhase(-1);
    setDone([]);
    setReadyToContinue(false);
    setSelectedMode("text");
    setImageAttachment(null);
    setImageError("");
    setFollowUpError("");
  }, []);

  const applyCurrentEntry = React.useCallback((entry) => {
    setProblem(entry.problem);
    setSelectedMode(entry.recommendedMode || "text");
    setImageAttachment(entry.imageAttachment || null);
    setImageError("");
    setFollowUpError("");

    if (entry.questionType === "multiple-choice" && !entry.quizUnlocked) {
      setSolving(false);
      setPhase(-1);
      setDone([]);
      setReadyToContinue(false);
      return;
    }

    setSolving(true);
    setPhase(entry.steps.length - 1);
    setDone(createCompletedStepIndexes(entry.steps));
    setReadyToContinue(false);
  }, []);

  React.useEffect(() => {
    if (current) {
      applyCurrentEntry(current);
      return;
    }

    resetComposer();
  }, [applyCurrentEntry, current, resetComposer]);

  const updateCurrentHistoryItem = React.useCallback(
    (updater) => {
      if (!currentId) return;

      setHistory((items) =>
        items.map((item) => (item.id === currentId ? updater(item) : item)),
      );
    },
    [currentId],
  );

  const playSolvedSteps = React.useCallback((entry) => {
    let index = 0;

    const advance = () => {
      if (index >= entry.steps.length) {
        setReadyToContinue(true);
        return;
      }

      setPhase(index);
      setTimeout(
        () => {
          setDone((currentDone) => [...currentDone, index]);
          index += 1;
          setTimeout(advance, 500);
        },
        index === 2 ? 1800 : 1500,
      );
    };

    advance();
  }, []);

  const handleNewProblem = React.useCallback(() => {
    setCurrentId(null);
    setFollowUpError("");
  }, []);

  const openImagePicker = React.useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const removeImage = React.useCallback(() => {
    setImageAttachment(null);
    setImageError("");
  }, []);

  const handleImageChange = React.useCallback(async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Please upload an image smaller than 5 MB.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setImageAttachment({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl,
      });
      setImageError("");
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : "Could not load the selected image.",
      );
    }
  }, []);

  const handleStart = React.useCallback(async () => {
    if (!problem.trim() && !imageAttachment) return;

    setSolving(true);
    setPhase(-1);
    setDone([]);
    setReadyToContinue(false);
    setFollowUpError("");

    try {
      const response = await fetch("/api/problem-solver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem,
          mbtiType: agent || "INFJ",
          imageDataUrl: imageAttachment?.dataUrl || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Бодлого тайлбарлах үед алдаа гарлаа.");
      }

      const fresh = buildSolvedHistoryItem({
        data,
        problem,
        imageAttachment,
      });

      setHistory((items) => trimHistoryItems([fresh, ...items]));
      setCurrentId(fresh.id);
      playSolvedSteps(fresh);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Бодлого тайлбарлах үед алдаа гарлаа.";

      const fresh = buildErrorHistoryItem({
        message,
        problem,
        imageAttachment,
      });

      setHistory((items) => trimHistoryItems([fresh, ...items]));
      setCurrentId(fresh.id);
      setPhase(0);
      setDone([0]);
      setReadyToContinue(true);
    }
  }, [agent, imageAttachment, playSolvedSteps, problem]);

  const continueWithPractice = React.useCallback(async () => {
    if (!current || generatingPractice) return;

    setGeneratingPractice(true);
    setFollowUpError("");

    try {
      const practiceStep = current.steps?.find((step) => step.phase === "practice");

      const response = await fetch("/api/problem-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalProblem: current.problem,
          originalTitle: current.t,
          originalTag: current.tag,
          practiceHint: practiceStep?.content || "",
          mbtiType: agent || "INFJ",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Дараагийн адил төстэй бодлого үүсгэх үед алдаа гарлаа.",
        );
      }

      const choices = normalizePracticeChoices(data.choices || []);

      if (choices.length !== 4) {
        throw new Error("AI 4 choice-той шинэ бодлого үүсгэсэнгүй.");
      }

      const nextProblem = buildPracticeHistoryItem({
        data,
        current,
        choices,
      });

      setHistory((items) => trimHistoryItems([nextProblem, ...items]));
      setCurrentId(nextProblem.id);
    } catch (error) {
      setFollowUpError(
        error instanceof Error
          ? error.message
          : "Дараагийн адил төстэй бодлого үүсгэх үед алдаа гарлаа.",
      );
    } finally {
      setGeneratingPractice(false);
    }
  }, [agent, current, generatingPractice]);

  const selectPracticeChoice = React.useCallback(
    (choiceId) => {
      if (!current || current.quizUnlocked) return;

      updateCurrentHistoryItem((item) => ({
        ...item,
        studentChoice: choiceId,
      }));
    },
    [current, updateCurrentHistoryItem],
  );

  const checkPracticeAnswer = React.useCallback(() => {
    if (
      !current ||
      current.questionType !== "multiple-choice" ||
      !current.studentChoice
    ) {
      return;
    }

    updateCurrentHistoryItem((item) => ({
      ...item,
      quizUnlocked: true,
    }));
  }, [current, updateCurrentHistoryItem]);

  const generateVideo = React.useCallback(async () => {
    if (!current || generatingVideo) return;

    setSelectedMode("video");
    setVideoUrl("");
    setVideoStatus("queued");
    setVideoProgress(0);
    setGeneratingVideo(true);

    try {
      const response = await fetch("/api/problem-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem: current.problem,
          mbtiType: agent || "INFJ",
          explanation:
            current.learningModes?.video || current.steps?.[0]?.content || "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Видео үүсгэх үед алдаа гарлаа.");
      }

      const poll = async () => {
        const statusResponse = await fetch(
          `/api/problem-video/status/${data.videoId}`,
        );
        const statusData = await statusResponse.json();

        if (!statusResponse.ok) {
          throw new Error(
            statusData.error || "Видео status шалгахад алдаа гарлаа.",
          );
        }

        setVideoStatus(statusData.status);
        setVideoProgress(statusData.progress || 0);

        if (statusData.status === "completed") {
          setVideoUrl(statusData.videoUrl);
          setGeneratingVideo(false);
          return;
        }

        if (statusData.status === "failed") {
          throw new Error("Видео үүсгэх ажил амжилтгүй боллоо.");
        }

        setTimeout(poll, 5000);
      };

      poll();
    } catch (error) {
      setGeneratingVideo(false);
      setVideoStatus("failed");
      console.error(error);
    }
  }, [agent, current, generatingVideo]);

  return {
    current,
    showRightPanel,
    headerTag: current ? current.tag : "Workspace",
    headerTitle: current?.t || null,
    headerStamp: current?.d || "",
    historySidebarProps: {
      items: history,
      currentId,
      onPick: setCurrentId,
      onBack,
      onNew: handleNewProblem,
    },
    problemPanelProps: {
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
      onProblemChange: setProblem,
      onSelectHistory: setCurrentId,
      onNew: handleNewProblem,
      onStart: handleStart,
      onOpenImagePicker: openImagePicker,
      onRemoveImage: removeImage,
      onImageChange: { ref: fileInputRef, handler: handleImageChange },
      onSelectPracticeChoice: selectPracticeChoice,
      onCheckPracticeAnswer: checkPracticeAnswer,
    },
    rightPanelProps: {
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
      showFinishButton: showContinueButton && isPracticeGenerated,
      generatingPractice,
      followUpError,
      onSelectMode: setSelectedMode,
      onGenerateVideo: generateVideo,
      onNext: continueWithPractice,
      onFinish: () => onComplete && onComplete(),
    },
  };
}
