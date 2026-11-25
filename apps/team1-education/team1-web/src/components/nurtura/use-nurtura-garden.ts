/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";
import { DEFAULT_COMPLETED_TOOLS, REWARD_POOL } from "./nurtura-config";

export function useNurturaGarden({
  stage,
  onStageChange,
  initialProgress = 0,
  initialCompleted,
  onProgressChange,
  onCompletedChange,
  disabled = false,
  onLockedAction,
  pointsPerStage,
}: any) {
  const [progress, setProgress] = React.useState(initialProgress);
  const [completed, setCompleted] = React.useState(initialCompleted ?? DEFAULT_COMPLETED_TOOLS);

  React.useEffect(() => {
    onCompletedChange?.(completed);
  }, [completed, onCompletedChange]);
  const [dropFx, setDropFx] = React.useState(null);
  const [dragging, setDragging] = React.useState(null);
  const [reward, setReward] = React.useState(null);

  React.useEffect(() => {
    setProgress(initialProgress);
  }, [initialProgress]);

  const updateProgress = React.useCallback((nextProgress: number) => {
    setProgress(nextProgress);
    onProgressChange?.(nextProgress);
  }, [onProgressChange]);

  const handleDropTool = React.useCallback((toolId: string) => {
    if (disabled) {
      onLockedAction?.();
      return;
    }

    const freeTools = ["shovel", "seed"];
    if (!freeTools.includes(toolId) && (completed[toolId] || 0) <= 0) return;

    setDropFx(toolId);
    setTimeout(() => setDropFx(null), 1400);
    setCompleted((current) => ({
      ...current,
      [toolId]: Math.max(0, (current[toolId] || 0) - 1),
    }));

    if (toolId === "shovel") {
      onStageChange(stage === -1 ? 0 : -1);
      updateProgress(0);
      return;
    }

    if (toolId === "seed" && stage === 0) {
      onStageChange(1);
      updateProgress(0);
      return;
    }

    if (stage > 0 && stage < 5) {
      const adds = { water: 1, sun: 1, mulch: 1, song: 1, compost: 2, prune: 1 };
      const add = adds[toolId] || 0;

      if (!add) return;

      const next = progress + add;

      if (next >= pointsPerStage) {
        onStageChange(Math.min(5, stage + 1));
        updateProgress(0);
      } else {
        updateProgress(next);
      }
    }
  }, [completed, disabled, onLockedAction, onStageChange, pointsPerStage, progress, stage, updateProgress]);

  const handleDrag = React.useCallback((toolId: string) => {
    if (disabled) {
      onLockedAction?.();
      return;
    }

    setDragging(toolId);

    const onPointerUp = (event: PointerEvent) => {
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const onPatch = element && element.closest("[data-dirt-patch]");

      if (onPatch) {
        handleDropTool(toolId);
      }

      setDragging(null);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointerup", onPointerUp);
  }, [disabled, handleDropTool, onLockedAction]);

  const handleDropFromDragging = React.useCallback(() => {
    if (dragging) {
      handleDropTool(dragging);
    }
  }, [dragging, handleDropTool]);

  const awardRandomReward = React.useCallback(() => {
    const earned = {};

    earned[REWARD_POOL[Math.floor(Math.random() * REWARD_POOL.length)]] = 1;

    if (Math.random() > 0.6) {
      const second = REWARD_POOL[Math.floor(Math.random() * REWARD_POOL.length)];
      earned[second] = (earned[second] || 0) + 1;
    }

    setReward(earned);
    setCompleted((current) => {
      const next = { ...current };

      Object.entries(earned).forEach(([key, value]: any) => {
        next[key] = (next[key] || 0) + value;
      });

      return next;
    });

    return earned;
  }, []);

  const resetCompleted = React.useCallback((next: any) => {
    setCompleted(next);
  }, []);

  return {
    completed,
    dragging,
    dropFx,
    progress,
    reward,
    awardRandomReward,
    handleDrag,
    handleDropFromDragging,
    resetCompleted,
  };
}
