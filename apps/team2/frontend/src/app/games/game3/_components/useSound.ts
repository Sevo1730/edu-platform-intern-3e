'use client';
import { useRef, useCallback, useState } from 'react';

// Бүх mutable state-ийг нэг ref-д хадгалснаар
// closure-ийн асуудал огт гарахгүй.
interface SoundState {
  muted: boolean;
  ctx:   AudioContext | null;
  bgm:   HTMLAudioElement | null;
}

export function useSound() {
  const [muted, setMuted] = useState(false);
  const s = useRef<SoundState>({ muted: false, ctx: null, bgm: null });

  // AudioContext-ийг хэрэгтэй үед л үүсгэнэ
  const getCtx = useCallback((): AudioContext => {
    if (!s.current.ctx) s.current.ctx = new AudioContext();
    if (s.current.ctx.state === 'suspended') s.current.ctx.resume();
    return s.current.ctx;
  }, []);

  // ── Core synth ────────────────────────────────────────────────

  const playSynth = useCallback((
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    dur: number,
    vol = 0.25,
  ) => {
    // SFX үргэлж дуугарна — mute зөвхөн BGM-д нөлөөлнө
    const ctx  = getCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + dur);

    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  }, [getCtx]);

  // ── Sound effects ─────────────────────────────────────────────

  const playCoin = useCallback(() => {
    playSynth('sine', 700, 1100, 0.12, 0.22);
    setTimeout(() => playSynth('sine', 900, 1300, 0.09, 0.15), 60);
  }, [playSynth]);

  const playShield = useCallback(() => {
    playSynth('sawtooth', 200, 800, 0.18, 0.12);
    playSynth('sine',     400, 900, 0.22, 0.08);
  }, [playSynth]);

  const playHealth = useCallback(() => {
    playSynth('sine', 280, 560, 0.14, 0.28);
    setTimeout(() => playSynth('sine', 320, 480, 0.10, 0.18), 80);
  }, [playSynth]);

  const playMove = useCallback(() => {
    playSynth('square', 160, 140, 0.04, 0.08);
  }, [playSynth]);

  const playBlock = useCallback(() => {
    playSynth('square', 300, 150, 0.08, 0.18);
  }, [playSynth]);

  // ── BGM ───────────────────────────────────────────────────────

  const startBGM = useCallback(() => {
    if (s.current.muted) return;   // BGM: muted үед эхлүүлэхгүй
    try {
      if (!s.current.bgm) {
        s.current.bgm = new Audio('/sounds/Rokit Bay - Bor Arist Gump (Official Audio).mp3');
        s.current.bgm.loop   = true;
        s.current.bgm.volume = 0.25;
      }
      s.current.bgm.currentTime = 0;
      s.current.bgm.play().catch(() => {});
    } catch { /* file not found — ignore */ }
  }, []);

  const stopBGM = useCallback(() => {
    if (!s.current.bgm) return;
    s.current.bgm.pause();
    s.current.bgm.currentTime = 0;
  }, []);

  // ── Mute toggle ───────────────────────────────────────────────

  const toggleMute = useCallback(() => {
    s.current.muted = !s.current.muted;
    setMuted(s.current.muted);
    if (s.current.bgm) {
      if (s.current.muted) s.current.bgm.pause();
      else                  s.current.bgm.play().catch(() => {});
    }
  }, []);

  return { muted, toggleMute, playCoin, playShield, playHealth, playMove, playBlock, startBGM, stopBGM };
}
