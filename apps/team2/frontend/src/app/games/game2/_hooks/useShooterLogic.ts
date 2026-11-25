'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { mountShooterGameEngine } from '../_lib/gameEngine';
import type {
  GameEngineApi,
  GameScreen,
  HudState,
} from '../_lib/types';

export function useShooterLogic(initialPlayerName: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameApiRef = useRef<GameEngineApi>({ playerName: initialPlayerName });

  const [screen, setScreen] = useState<GameScreen>('name');
  const [finalScore, setFinalScore] = useState(0);
  const [finalWave, setFinalWave] = useState(1);
  const [, setHud] = useState<HudState>({
    score: 0,
    wave: 1,
    health: 5,
    ammo: 10,
    reloading: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    return mountShooterGameEngine(canvas, ctx, gameApiRef.current, {
      setHud,
      setScreen,
      setFinalScore,
      setFinalWave,
    });
  }, []);

  const startGame = useCallback(() => {
    gameApiRef.current.startGame?.(initialPlayerName);
  }, [initialPlayerName]);

  const replay = useCallback(() => {
    gameApiRef.current.startGame?.(gameApiRef.current.playerName || 'PLAYER');
  }, []);

  return {
    canvasRef,
    screen,
    finalScore,
    finalWave,
    startGame,
    replay,
  };
}
