/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
"use client";

import { useUser } from "@clerk/nextjs";
import React from "react";

import { AuthModal } from "@/app/_components/auth-modal";
import { getTree, syncUserToService, upsertTree } from "@/lib/team1-service";

import { DirtPatch, GrowthPanel, Hero, NavBar } from "./landing";
import { RewardScreen } from "./modals";
import { NurturaBackground } from "./nurtura-background";
import {
  FONT_PAIRS,
  POINTS_PER_STAGE,
  SEASON,
  TOOL_DEFS,
  TWEAK_DEFAULTS,
  VIEW_OPTIONS,
} from "./nurtura-config";
import {
  MBTIIntro,
  MBTIManualEntry,
  MBTIQuiz,
  MBTIResult,
} from "./quiz";
import {
  TweakRadio,
  TweakSection,
  TweakSelect,
  TweakSlider,
  TweaksPanel,
  useTweaks,
} from "./tweaks-panel";
import { useNurturaGarden } from "./use-nurtura-garden";
import { useNurturaTheme } from "./use-nurtura-theme";
import { Workspace } from "./workspace";

const SIGNED_OUT_STAGE = 1;
const FIRST_LOGGED_IN_STAGE = -1;
const toolsKey = (uid: string) => `nurtura-tools:${uid}`;

export default function NurturaApp({ initialView = "landing" }: { initialView?: string }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [view, setView] = React.useState(() => {
    try {
      const stored = sessionStorage.getItem("nurtura-view");
      return stored && VIEW_OPTIONS.includes(stored) ? stored : initialView;
    } catch {
      return initialView;
    }
  });
  const [reward, setReward] = React.useState(null);
  const [mbti, setMbti] = React.useState(null);
  const [treeProgress, setTreeProgress] = React.useState(0);
  const [serviceUserId, setServiceUserId] = React.useState<string | null>(null);
  const [treeReady, setTreeReady] = React.useState(false);
  const [activeAuthModal, setActiveAuthModal] = React.useState<string | null>(null);
  const [authWarning, setAuthWarning] = React.useState<string | null>(null);
  const lastSavedTreeRef = React.useRef<string | null>(null);

  useNurturaTheme(t, FONT_PAIRS);

  const isMeliciapt = isSignedIn && (
    user?.username === "meliciapt" ||
    user?.primaryEmailAddress?.emailAddress?.startsWith("meliciapt")
  );
  const meliciaptTools = isMeliciapt
    ? { seed: 99, shovel: 99, water: 99, sun: 99, mulch: 99, song: 99, compost: 99, prune: 99 }
    : undefined;

  const {
    completed,
    dragging,
    dropFx,
    awardRandomReward,
    handleDrag,
    handleDropFromDragging,
    resetCompleted,
    reward: earnedReward,
  } = useNurturaGarden({
    stage: t.stage,
    initialProgress: treeProgress,
    initialCompleted: meliciaptTools,
    onStageChange: (nextStage) => setTweak("stage", nextStage),
    onProgressChange: setTreeProgress,
    onCompletedChange: (next: any) => {
      if (!serviceUserId) return;
      try { localStorage.setItem(toolsKey(serviceUserId), JSON.stringify(next)); } catch {}
    },
    disabled: !isSignedIn,
    onLockedAction: () => {
      setAuthWarning("Log in to start growing your tree.");
      setActiveAuthModal("sign-in");
    },
    pointsPerStage: POINTS_PER_STAGE,
  });

  React.useEffect(() => {
    if (isSignedIn) {
      setActiveAuthModal(null);
      setAuthWarning(null);
    }
  }, [isSignedIn]);

  React.useEffect(() => {
    if (view === "reward") return;
    try { sessionStorage.setItem("nurtura-view", view); } catch {}
  }, [view]);

  React.useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      setServiceUserId(null);
      setTreeReady(true);
      setTreeProgress(0);
      setTweak("stage", SIGNED_OUT_STAGE);
      return;
    }

    const email = user.primaryEmailAddress?.emailAddress;

    if (!email) {
      setServiceUserId(null);
      setTreeReady(true);
      setTweak("stage", FIRST_LOGGED_IN_STAGE);
      setTreeProgress(0);
      return;
    }

    let cancelled = false;

    setTreeReady(false);

    syncUserToService({
      firstName: user.firstName || user.username || "User",
      email,
    })
      .then(async (serviceUser) => {
        if (!serviceUser) {
          if (cancelled) return;

          lastSavedTreeRef.current = null;
          setServiceUserId(null);
          setTweak("stage", FIRST_LOGGED_IN_STAGE);
          setTreeProgress(0);
          setTreeReady(true);
          return;
        }

        const savedTree = await getTree(serviceUser.id);

        if (cancelled) return;

        const nextStage = Number.isFinite(savedTree?.level)
          ? savedTree.level
          : FIRST_LOGGED_IN_STAGE;
        const nextProgress = Number.isFinite(savedTree?.experience)
          ? savedTree.experience
          : 0;

        lastSavedTreeRef.current = `${serviceUser.id}:${nextStage}:${nextProgress}`;
        setServiceUserId(serviceUser.id);
        setTweak("stage", nextStage);
        setTreeProgress(nextProgress);

        try {
          const raw = localStorage.getItem(toolsKey(serviceUser.id));
          if (raw) {
            resetCompleted(JSON.parse(raw));
          } else if (isMeliciapt) {
            resetCompleted(meliciaptTools);
          }
        } catch {}

        setTreeReady(true);
      })
      .catch((error) => {
        console.error("Failed to load tree state:", error);

        if (cancelled) return;

        setServiceUserId(null);
        setTweak("stage", FIRST_LOGGED_IN_STAGE);
        setTreeProgress(0);
        setTreeReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, setTweak, user]);

  React.useEffect(() => {
    if (!isSignedIn || !serviceUserId || !treeReady) return;

    const snapshot = `${serviceUserId}:${t.stage}:${treeProgress}`;

    if (lastSavedTreeRef.current === snapshot) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      upsertTree({
        userId: serviceUserId,
        level: t.stage,
        experience: treeProgress,
      })
        .then((savedTree) => {
          lastSavedTreeRef.current = `${serviceUserId}:${savedTree.level}:${savedTree.experience}`;
        })
        .catch((error) => {
          console.error("Failed to save tree state:", error);
        });
    }, 200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isSignedIn, serviceUserId, t.stage, treeProgress, treeReady]);

  const requireLogin = React.useCallback((message: string) => {
    setAuthWarning(message);
    setActiveAuthModal("sign-in");
  }, []);

  const toggleTheme = () => {
    setTweak("theme", t.theme === "dusk" ? "day" : "dusk");
  };

  const handleSolveComplete = () => {
    setReward(awardRandomReward());
    setView("reward");
  };

  const navProps = {
    isSignedIn,
    onToggleTheme: toggleTheme,
    theme: t.theme,
  };
  const highlightToolId =
    isSignedIn && treeReady
      ? t.stage === -1
        ? "shovel"
        : t.stage === 0
          ? "seed"
          : null
      : null;
  const onboardingCallout =
    highlightToolId === "shovel"
      ? "Start here. Use the shovel to dig the bare dirt."
      : highlightToolId === "seed"
        ? "Next, plant the seed to start your tree."
        : null;

  const handleStepOne = React.useCallback(() => {
    if (!isSignedIn) {
      requireLogin("Log in to unlock Step 1 and discover your MBTI learning type.");
      return;
    }

    setAuthWarning(null);
    setView("mbti-intro");
  }, [isSignedIn, requireLogin]);

  const handleStepTwo = React.useCallback(() => {
    if (!isSignedIn) {
      requireLogin("Log in to unlock Step 2 and open your learning workspace.");
      return;
    }

    setAuthWarning(null);
    setView("workspace");
  }, [isSignedIn, requireLogin]);

  return (
    <div
      className="paper-grain"
      style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}
    >
      <NurturaBackground />

      {view !== "workspace" && view !== "reward" && (
        <NavBar {...navProps} variant="marketing" />
      )}

      {view === "landing" && (
        <>
          <Hero
            agentName="Nurtura"
            isSignedIn={isSignedIn}
            onMBTI={handleStepOne}
            onAskAgent={handleStepTwo}
          />
          {authWarning ? (
            <div
              role="alert"
              style={{
                width: "min(560px, calc(100vw - 48px))",
                margin: "-10px auto 28px",
                padding: "14px 18px",
                borderRadius: 18,
                background: "rgba(244, 217, 158, 0.24)",
                border: "1px solid rgba(170, 126, 62, 0.28)",
                color: "var(--ink)",
                textAlign: "center",
                fontSize: 14,
                lineHeight: 1.45,
                position: "relative",
                zIndex: 5,
              }}
            >
              {authWarning}
            </div>
          ) : null}
          <GrowthPanel
            onDrag={handleDrag}
            dragging={dragging}
            completed={completed}
            tools={TOOL_DEFS}
            disabled={!isSignedIn}
            highlightToolId={highlightToolId}
            callout={onboardingCallout}
            onLockedAction={() => requireLogin("Log in to start growing your tree.")}
          />
          <div data-dirt-patch>
            <DirtPatch
              stage={t.stage}
              season={SEASON}
              dropFx={dropFx}
              progress={treeProgress}
              pointsPerStage={POINTS_PER_STAGE}
              onDrop={handleDropFromDragging}
              interactive={isSignedIn}
              hint={!isSignedIn ? "log in to start growing →" : undefined}
            />
          </div>
        </>
      )}

      {activeAuthModal ? (
        <AuthModal
          mode={activeAuthModal}
          onClose={() => setActiveAuthModal(null)}
          onSwitch={(mode) => setActiveAuthModal(mode)}
        />
      ) : null}

      {view === "mbti-intro" && (
        <MBTIIntro
          onTakeQuiz={() => setView("mbti-quiz")}
          onAlreadyKnow={() => setView("mbti-manual")}
          onBack={() => setView("landing")}
        />
      )}

      {view === "mbti-quiz" && (
        <MBTIQuiz
          onComplete={(type) => {
            setMbti(type);
            setView("mbti-result");
          }}
          onBack={() => setView("mbti-intro")}
          onSkip={() => setView("mbti-manual")}
        />
      )}

      {view === "mbti-manual" && (
        <MBTIManualEntry
          onComplete={(type) => {
            setMbti(type);
            setView("mbti-result");
          }}
          onBack={() => setView("mbti-intro")}
        />
      )}

      {view === "mbti-result" && (
        <MBTIResult
          type={mbti || "INFJ"}
          onContinue={() => setView("workspace")}
        />
      )}

      {view === "workspace" && (
        <>
          <NavBar {...navProps} variant="workspace" />
          <Workspace
            agent={mbti || "INFJ"}
            historyScope={
              serviceUserId ||
              user?.id ||
              user?.primaryEmailAddress?.emailAddress ||
              "local"
            }
            onBack={() => setView("landing")}
            onComplete={handleSolveComplete}
          />
        </>
      )}

      {view === "reward" && (
        <RewardScreen
          earned={reward || earnedReward || { water: 1 }}
          onContinue={() => setView("landing")}
        />
      )}

      <TweaksPanel title="Tweaks">
        <TweakSection label="Garden" />
        <TweakSlider
          label="Tree stage"
          value={t.stage}
          min={-1}
          max={5}
          step={1}
          onChange={(value) => setTweak("stage", value)}
        />

        <TweakSection label="Theme" />
        <TweakRadio
          label="Mode"
          value={t.theme}
          options={[
            { value: "day", label: "Day" },
            { value: "dusk", label: "Dusk" },
          ]}
          onChange={(value) => setTweak("theme", value)}
        />
        <TweakSelect
          label="Palette"
          value={t.palette}
          options={[
            { value: "default", label: "Cottage cream" },
            { value: "meadow", label: "Meadow" },
            { value: "dusk-rose", label: "Dusk rose" },
            { value: "lake", label: "Lake" },
          ]}
          onChange={(value) => setTweak("palette", value)}
        />
        <TweakSelect
          label="Fonts"
          value={t.fontPair}
          options={[
            { value: "fraunces", label: "Fraunces × Geist" },
            { value: "serif", label: "Instrument × Geist" },
            { value: "hand", label: "Caveat × Geist" },
          ]}
          onChange={(value) => setTweak("fontPair", value)}
        />

        <TweakSection label="Motion" />
        <TweakSlider
          label="Animation speed"
          value={t.speed}
          min={0.25}
          max={2}
          step={0.25}
          unit="×"
          onChange={(value) => setTweak("speed", value)}
        />

        <TweakSection label="Jump to" />
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {VIEW_OPTIONS.map((nextView) => (
            <button
              key={nextView}
              className="twk-btn secondary"
              style={{ flex: "1 0 auto" }}
              onClick={() => setView(nextView)}
            >
              {nextView}
            </button>
          ))}
        </div>
      </TweaksPanel>
    </div>
  );
}
