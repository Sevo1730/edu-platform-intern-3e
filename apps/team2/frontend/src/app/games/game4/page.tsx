'use client';

// page.tsx — ZenWave + Jigsaw Puzzle нийлүүлсэн эцсийн хувилбар

import { useReducer, useEffect, useRef, useState } from 'react';
import type { AppState, AppAction, SoundId } from './types';
import { DEFAULT_SOUNDS, BUILTIN_PRESETS, SOUND_CONFIGS } from './constants';
import { persist, load, cn } from './utils';
import { getAudioEngine } from './engine';
import { BackgroundScene, BgSelectorPanel } from './Background';
import { SoundMixerPanel } from './mix';
import { useGame } from '@/app/context/GameContext';
import { PuzzleGame } from './Puzzlegame';
import { millisecondsToMinutes } from '@/lib/time';

// ── Reducer ───────────────────────────────────────────────────────────────────

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_MIXER':
      return { ...state, mixerOpen: !state.mixerOpen, bgPanelOpen: false };
    case 'TOGGLE_BG_PANEL':
      return { ...state, bgPanelOpen: !state.bgPanelOpen, mixerOpen: false };
    case 'CLOSE_ALL':
      return { ...state, mixerOpen: false, bgPanelOpen: false };
    case 'TOGGLE_SOUND':
      return {
        ...state,
        sounds: { ...state.sounds, [action.id]: { ...state.sounds[action.id], active: !state.sounds[action.id].active } },
      };
    case 'SET_VOLUME':
      return {
        ...state,
        sounds: { ...state.sounds, [action.id]: { ...state.sounds[action.id], volume: action.volume } },
      };
    case 'STOP_ALL':
      return {
        ...state,
        sounds: Object.fromEntries(Object.entries(state.sounds).map(([k, v]) => [k, { ...v, active: false }])) as AppState['sounds'],
      };
    case 'SET_BG':
      return { ...state, activeBg: action.id };
    case 'SAVE_PRESET':
      return {
        ...state,
        presets: [...state.presets, { id: `custom-${Date.now()}`, name: action.name, bgId: state.activeBg, createdAt: Date.now(), sounds: { ...state.sounds } }],
      };
    case 'LOAD_PRESET':
      return { ...state, sounds: { ...action.preset.sounds }, activeBg: action.preset.bgId };
    case 'DELETE_PRESET':
      return { ...state, presets: state.presets.filter(p => p.createdAt === 0 || p.id !== action.id) };
    default:
      return state;
  }
}

const KEY = 'zenwave_game4_v1';

function init(): AppState {
  const saved = load<Partial<AppState>>(KEY, {});
  return {
    mixerOpen: false,
    bgPanelOpen: false,
    activeBg: saved.activeBg ?? 'rain',
    sounds: saved.sounds ?? DEFAULT_SOUNDS,
    presets: saved.presets ?? BUILTIN_PRESETS,
  };
}

// ── ElapsedTimer ──────────────────────────────────────────────────────────────

function ElapsedTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(elapsed / 3600).toString().padStart(2, '0');
  const m = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0');
  const s = (elapsed % 60).toString().padStart(2, '0');

  return (
    <div className="fixed top-5 right-5 z-50 flex items-center gap-[6px] px-[12px] py-[6px] rounded-[18px] bg-[rgba(8,12,20,0.88)] border border-white/[0.08] backdrop-blur-[20px]">
      <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
        <circle cx="5.5" cy="5.5" r="4.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1"/>
        <line x1="5.5" y1="2.5" x2="5.5" y2="5.5" stroke="rgba(120,200,255,0.7)" strokeWidth="1" strokeLinecap="round"/>
        <line x1="5.5" y1="5.5" x2="7.5" y2="6.6" stroke="rgba(120,200,255,0.7)" strokeWidth="1" strokeLinecap="round"/>
      </svg>
      <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.05em' }}>
        {h}:{m}:{s}
      </span>
    </div>
  );
}

// ── CenterDisplay ─────────────────────────────────────────────────────────────

function CenterDisplay({ state }: { state: AppState }) {
  const panelOpen   = state.mixerOpen || state.bgPanelOpen;
  const activeSounds = SOUND_CONFIGS.filter(c => state.sounds[c.id].active);

  return (
    <div
      className="fixed inset-0 z-10 flex flex-col items-center justify-center pointer-events-none select-none transition-opacity duration-500"
      style={{ opacity: panelOpen ? 0 : 1 }}
    >
      <div className="mt-[34px] min-h-[52px] flex absolute z-20 top-[70px]">
        {activeSounds.length > 0 ? (
          <div className="flex items-end gap-[22px]">
            {activeSounds.map((cfg, i) => (
              <div key={cfg.id} className="flex flex-col items-center gap-[6px]" style={{ animationDelay: `${i * 0.07}s` }}>
                <div className="flex items-end gap-[2px] h-[18px]">
                  {[4, 10, 6, 14, 8].map((h, j) => (
                    <div key={j} className="w-[2px] rounded-full"
                      style={{ background: `${cfg.color}88`, height: h, animation: `wave ${0.8 + j * 0.12}s ease-in-out ${j * 0.1}s infinite alternate` }} />
                  ))}
                </div>
                <span className="text-[13px] leading-none" role="img" aria-label={cfg.label}>{cfg.emoji}</span>
                <span className="text-[8px] text-white/28 tracking-[0.22em] uppercase font-medium">{cfg.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-white/22 tracking-[0.22em] uppercase">
            Press{' '}
            <kbd className="bg-white/[0.08] border border-white/12 rounded px-[7px] py-[2px] text-[9px] font-mono text-white/35 not-italic">M</kbd>
            {' '}to open mixer
          </p>
        )}
      </div>
      <p className="absolute bottom-6 text-[9px] text-white/10 tracking-[0.26em] uppercase">
        Focus · Relax · Sleep
      </p>
    </div>
  );
}

// ── FloatingButtons ───────────────────────────────────────────────────────────

function FloatingButtons({
  state,
  dispatch,
  onOpenPuzzle,
}: {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  onOpenPuzzle: () => void;
}) {
  const activeCount = SOUND_CONFIGS.filter(c => state.sounds[c.id].active).length;

  return (
    <>
      {/* Mixer button — top right (below timer) */}
      <div className="fixed top-[68px] right-5 z-50">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_MIXER' })}
          className={cn(
            'flex items-center gap-[9px] pl-[13px] pr-[15px] h-[38px] rounded-[22px]',
            'bg-[rgba(8,12,20,0.92)] border border-white/[0.08]',
            'backdrop-blur-[20px]',
            'text-[12px] font-medium text-white/65',
            'transition-all duration-200 focus-visible:outline-none',
            'hover:text-white hover:-translate-y-[1px] active:scale-[0.97]',
            state.mixerOpen && 'bg-white/[0.09] border-white/18 text-white',
          )}
          aria-label={state.mixerOpen ? 'Close mixer' : 'Open mixer'}
          aria-expanded={state.mixerOpen}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={{ opacity: 0.65 }}>
            <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
          <span>{state.mixerOpen ? 'Mixer' : 'Sounds'}</span>
          {activeCount > 0 && (
            <div className="flex items-end gap-[1.5px] h-[12px]">
              {['.65s','.9s','.75s','1s','.8s'].map((dur, i) => (
                <div key={i} className="w-[2px] rounded-full bg-white/55"
                  style={{ height: '4px', animation: `wave ${dur} ease-in-out ${i * 0.12}s infinite alternate` }} />
              ))}
            </div>
          )}
          {activeCount > 0 && !state.mixerOpen && (
            <div className="w-[17px] h-[17px] rounded-full bg-white/12 border border-white/18 flex items-center justify-center text-[9px] font-bold text-white/75">
              {activeCount}
            </div>
          )}
        </button>
        {activeCount > 0 && (
          <div className="absolute inset-0 -z-10 rounded-[22px] pointer-events-none"
            style={{ boxShadow: '0 0 22px rgba(108,142,245,0.16), 0 0 44px rgba(108,142,245,0.07)' }} />
        )}
      </div>

      {/* BG button — left center */}
      <div className="fixed left-5 top-1/2 -translate-y-1/2 z-50">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_BG_PANEL' })}
          className={cn(
            'flex flex-col items-center justify-center gap-[7px]',
            'w-[38px] py-[13px] rounded-[22px]',
            'bg-[rgba(8,12,20,0.92)] border border-white/[0.08]',
            'backdrop-blur-[20px]',
            'transition-all duration-200 focus-visible:outline-none',
            'hover:translate-x-[2px] active:scale-[0.96]',
            state.bgPanelOpen && 'bg-white/[0.09] border-white/18',
          )}
          aria-label={state.bgPanelOpen ? 'Close background selector' : 'Open background selector'}
          aria-expanded={state.bgPanelOpen}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span className="text-[8px] font-semibold text-white/35 tracking-[0.22em] uppercase" style={{ writingMode: 'vertical-rl' }}>
            BG
          </span>
        </button>
      </div>

      {/* Puzzle button — bottom center */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <button
          onClick={onOpenPuzzle}
          className={cn(
            'flex items-center gap-[8px] pl-[14px] pr-[16px] h-[36px] rounded-[22px]',
            'bg-[rgba(8,12,20,0.88)] border border-white/[0.09]',
            'backdrop-blur-[20px]',
            'text-[11px] font-medium text-white/45',
            'transition-all duration-200 focus-visible:outline-none',
            'hover:text-white/75 hover:-translate-y-[1px] hover:border-white/18 active:scale-[0.97]',
          )}
          aria-label="Open jigsaw puzzle"
        >
          <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.7"/>
            <rect x="11" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.7"/>
            <rect x="1" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.7"/>
            <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.7"/>
            <circle cx="9" cy="4" r="1.6" stroke="currentColor" strokeWidth="1.1" fill="none" opacity="0.55"/>
            <circle cx="4" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.1" fill="none" opacity="0.55"/>
            <circle cx="14" cy="9" r="1.6" stroke="currentColor" strokeWidth="1.1" fill="none" opacity="0.55"/>
            <circle cx="9" cy="14" r="1.6" stroke="currentColor" strokeWidth="1.1" fill="none" opacity="0.55"/>
          </svg>
          <span>Puzzle</span>
          <div className="w-[5px] h-[5px] rounded-full bg-[rgba(120,200,255,0.45)]" />
        </button>
      </div>
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Page() {
  const { currentAvatar } = useGame();
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const prevRef           = useRef(state.sounds);
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const startTimeRef = useRef(Date.now());
  const stateRef = useRef(state);

  useEffect(() => { stateRef.current = state; }, [state]);

  // Persist
  useEffect(() => {
    persist(KEY, { sounds: state.sounds, activeBg: state.activeBg, presets: state.presets });
  }, [state.sounds, state.activeBg, state.presets]);

  // Audio engine sync
  useEffect(() => {
    const engine = getAudioEngine();
    const prev   = prevRef.current;
    (Object.keys(state.sounds) as SoundId[]).forEach(id => {
      const cur = state.sounds[id];
      const old = prev[id];
      if      (cur.active && !old.active)                     engine.play(id, cur.volume);
      else if (!cur.active && old.active)                     engine.stop(id);
      else if (cur.active && cur.volume !== old.volume)       engine.setVolume(id, cur.volume);
    });
    prevRef.current = state.sounds;
  }, [state.sounds]);

  useEffect(() => () => getAudioEngine().stopAll(), []);

  // Save session on leave (Next.js navigation + tab close)
  useEffect(() => {
    const buildBody = () => {
      const s = stateRef.current;
      const timeSpend = millisecondsToMinutes(Date.now() - startTimeRef.current);
      const activeSounds = (Object.keys(s.sounds) as SoundId[])
        .filter((id) => s.sounds[id].active)
        .join(',');
      return JSON.stringify({
        timeSpend,
        music: activeSounds || 'none',
        zurag: s.activeBg || 'none',
      });
    };

    // Tab close / refresh: sendBeacon (fire-and-forget)
    const onBeforeUnload = () => {
      navigator.sendBeacon('/api/game4/session', new Blob([buildBody()], { type: 'application/json' }));
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      // Next.js navigation: fetch with keepalive, then sync tasks
      fetch('/api/game4/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: buildBody(),
        keepalive: true,
      }).then(() => fetch('/api/tasks/sync', { method: 'POST' })).catch(() => {});
    };
  }, []);

  // Sync task progress every 2 minutes while on the page
  useEffect(() => {
    const interval = setInterval(() => {
      fetch('/api/tasks/sync', { method: 'POST' }).catch(() => {});
    }, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'm') { e.preventDefault(); dispatch({ type: 'TOGGLE_MIXER' }); }
      if (e.key.toLowerCase() === 'b') { e.preventDefault(); dispatch({ type: 'TOGGLE_BG_PANEL' }); }
      if (e.key.toLowerCase() === 'p') { e.preventDefault(); setPuzzleOpen(v => !v); }
      if (e.key === 'Escape') {
        if (puzzleOpen) { setPuzzleOpen(false); return; }
        dispatch({ type: 'CLOSE_ALL' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [puzzleOpen]);

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <BackgroundScene activeBg={state.activeBg} avatarSrc={currentAvatar.image} />
      <ElapsedTimer />
      <CenterDisplay state={state} />
      <FloatingButtons state={state} dispatch={dispatch} onOpenPuzzle={() => setPuzzleOpen(true)} />
      <SoundMixerPanel open={state.mixerOpen} state={state} dispatch={dispatch} />
      <BgSelectorPanel open={state.bgPanelOpen} activeBg={state.activeBg} dispatch={dispatch} />
      {puzzleOpen && <PuzzleGame onClose={() => setPuzzleOpen(false)} />}
    </main>
  );
}
