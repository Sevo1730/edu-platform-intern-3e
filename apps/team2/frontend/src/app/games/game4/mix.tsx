'use client';

import { useState } from 'react';
import type { AppState, AppAction, Preset, SoundId } from './types';
import { SOUND_CONFIGS } from './constants';
import { cn } from './utils';

// ── SoundCard ─────────────────────────────────────────────────

function SoundCard({
  soundId,
  sound,
  index,
  dispatch,
}: {
  soundId: SoundId;
  sound: AppState['sounds'][SoundId];
  index: number;
  dispatch: React.Dispatch<AppAction>;
}) {
  const cfg    = SOUND_CONFIGS.find(c => c.id === soundId)!;
  const volPct = Math.round(sound.volume * 100);

  return (
    <div
      className={cn(
        'relative rounded-[13px] border p-[11px_12px] transition-all duration-300 overflow-hidden',
        sound.active
          ? 'border-white/[0.13] bg-white/[0.04]'
          : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.034] hover:border-white/10'
      )}
      style={{
        animationDelay: `${index * 0.05}s`,
        boxShadow: sound.active ? `0 0 20px ${cfg.color}22` : undefined,
      }}
    >
      {/* Active tint */}
      {sound.active && (
        <div
          className="absolute inset-0 pointer-events-none rounded-[13px]"
          style={{ background: `radial-gradient(ellipse 80% 60% at 20% 50%, ${cfg.color}14, transparent 70%)` }}
        />
      )}

      <div className="relative z-10">
        {/* Top row */}
        <div className="flex items-center gap-[9px] mb-[9px]">
          <div className={cn(
            'w-[33px] h-[33px] rounded-[9px] border flex items-center justify-center flex-shrink-0 text-[15px] transition-colors duration-200',
            sound.active ? 'border-white/12 bg-white/[0.06]' : 'border-white/[0.08] bg-white/[0.04]'
          )}>
            <span role="img" aria-hidden="true">{cfg.emoji}</span>
          </div>

          <div className="flex-1 min-w-0">
            <p className={cn(
              'text-[12px] font-semibold leading-none transition-colors duration-200',
              sound.active ? 'text-white/90' : 'text-white/65'
            )}>
              {cfg.label}
            </p>
            <p className="text-[9px] text-white/[0.28] mt-[3px] truncate">{cfg.description}</p>
          </div>

          {/* Mini waveform */}
          {sound.active && (
            <div className="flex items-end gap-[2px] h-[13px] mr-1">
              {['0s','0.1s','0.05s','0.15s','0.08s'].map((del, i) => (
                <div
                  key={i}
                  className="w-[2px] rounded-full"
                  style={{
                    background: cfg.color,
                    height: `${3 + i * 2}px`,
                    animation: `wave 0.9s ease-in-out ${del} infinite alternate`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Toggle button */}
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SOUND', id: soundId })}
            className={cn(
              'w-[29px] h-[29px] rounded-[9px] border flex items-center justify-center flex-shrink-0',
              'transition-all duration-200 focus-visible:outline-none active:scale-95',
              sound.active
                ? 'bg-white/88 border-white/50 text-[#111] hover:bg-white'
                : 'bg-white/[0.06] border-white/10 text-white/45 hover:bg-white/10 hover:text-white/75 hover:border-white/18'
            )}
            style={sound.active ? { boxShadow: `0 0 12px ${cfg.color}44` } : undefined}
            aria-label={`${sound.active ? 'Pause' : 'Play'} ${cfg.label}`}
            aria-pressed={sound.active}
          >
            {sound.active ? (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Volume row */}
        <div className="flex items-center gap-[8px]">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" strokeLinecap="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
          <input
            type="range"
            min={0} max={100} step={1}
            value={volPct}
            disabled={!sound.active}
            onChange={e => dispatch({ type: 'SET_VOLUME', id: soundId, volume: Number(e.target.value) / 100 })}
            aria-label={`${cfg.label} volume`}
            className="flex-1"
            style={{ background: `linear-gradient(to right, ${cfg.color} ${volPct}%, rgba(255,255,255,0.12) ${volPct}%)` }}
          />
          <span className="text-[9px] text-white/[0.28] w-6 text-right tabular-nums flex-shrink-0">
            {volPct}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── PresetsSection ────────────────────────────────────────────

function PresetsSection({
  presets,
  dispatch,
}: {
  presets: Preset[];
  sounds: AppState['sounds'];
  dispatch: React.Dispatch<AppAction>;
}) {
  const [saving, setSaving] = useState(false);
  const [name, setName]     = useState('');
  const [loaded, setLoaded] = useState<string | null>(null);

  const builtins = presets.filter(p => p.createdAt === 0);
  const customs  = presets.filter(p => p.createdAt > 0);

  const handleLoad = (preset: Preset) => {
    dispatch({ type: 'LOAD_PRESET', preset });
    setLoaded(preset.id);
    setTimeout(() => setLoaded(null), 1500);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    dispatch({ type: 'SAVE_PRESET', name: name.trim() });
    setName(''); setSaving(false);
  };

  return (
    <div className="space-y-[9px]">
      <div className="flex items-center justify-between">
        <p className="text-[9px] font-semibold text-white/[0.28] uppercase tracking-[0.18em]">Presets</p>
        <button
          onClick={() => setSaving(v => !v)}
          className={cn(
            'flex items-center gap-1 px-[9px] py-[4px] rounded-[9px] text-[10px] font-medium',
            'border transition-all duration-200 focus-visible:outline-none',
            saving
              ? 'bg-white/[0.07] border-white/18 text-white/65'
              : 'bg-white/[0.04] border-white/[0.08] text-white/38 hover:text-white/55 hover:border-white/13'
          )}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Save mix
        </button>
      </div>

      {saving && (
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            maxLength={28}
            autoFocus
            placeholder="Name your mix…"
            onChange={e => setName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') { setSaving(false); setName(''); }
            }}
            className="flex-1 bg-white/[0.05] border border-white/10 rounded-[9px] px-3 py-[7px] text-[11px] text-white/80 placeholder-white/24 focus:outline-none focus:border-white/22 transition-colors"
          />
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="px-3 py-[7px] rounded-[9px] text-[11px] font-medium bg-white/[0.07] border border-white/13 text-white/60 hover:bg-white/11 hover:text-white transition-colors disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none"
          >
            Save
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-[5px]">
        {builtins.map(preset => (
          <button
            key={preset.id}
            onClick={() => handleLoad(preset)}
            className={cn(
              'flex items-center gap-[4px] px-[10px] py-[5px] rounded-[18px] text-[10px] font-medium',
              'border transition-all duration-200 focus-visible:outline-none active:scale-95',
              loaded === preset.id
                ? 'bg-white/[0.13] border-white/26 text-white'
                : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.08] hover:border-white/14 hover:text-white/78'
            )}
          >
            {loaded === preset.id ? (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            )}
            {preset.name}
          </button>
        ))}
      </div>

      {customs.length > 0 && (
        <div className="flex flex-wrap gap-[5px] pt-[6px] border-t border-white/[0.05]">
          {customs.map(preset => (
            <div key={preset.id} className="flex items-center gap-[3px] group">
              <button
                onClick={() => handleLoad(preset)}
                className={cn(
                  'flex items-center gap-[4px] px-[10px] py-[5px] rounded-[18px] text-[10px] font-medium',
                  'border transition-all duration-200 focus-visible:outline-none active:scale-95',
                  loaded === preset.id
                    ? 'bg-white/[0.13] border-white/26 text-white'
                    : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.08] hover:text-white/78'
                )}
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                {preset.name}
              </button>
              <button
                onClick={() => dispatch({ type: 'DELETE_PRESET', id: preset.id })}
                className="opacity-0 group-hover:opacity-100 w-[18px] h-[18px] rounded-[6px] bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/26 hover:text-red-400/70 hover:border-red-400/28 transition-all duration-200 focus-visible:outline-none"
                aria-label={`Delete ${preset.name}`}
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── SoundMixerPanel (main export) ────────────────────────────

export function SoundMixerPanel({
  open,
  state,
  dispatch,
}: {
  open: boolean;
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}) {
  const activeCount = SOUND_CONFIGS.filter(c => state.sounds[c.id].active).length;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/[0.18] backdrop-blur-[2px]"
          onClick={() => dispatch({ type: 'CLOSE_ALL' })}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed right-0 top-0 bottom-0 z-40 w-[296px] flex flex-col',
          'bg-[rgba(8,12,20,0.94)] border-l border-white/[0.08]',
          'backdrop-blur-[24px]',
          'shadow-[-24px_0_64px_rgba(0,0,0,0.5)]',
          'transition-transform duration-[380ms]',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
        style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
        role="dialog"
        aria-modal="true"
        aria-label="Sound mixer"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/[0.055] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-[29px] h-[29px] rounded-[10px] bg-white/5 border border-white/[0.08] flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" strokeLinecap="round">
                <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-semibold text-white/90">Sound Mixer</p>
                {activeCount > 0 && (
                  <div className="flex items-end gap-[2px] h-[13px]">
                    {['.7s','.9s','.8s','1s','.75s'].map((dur, i) => (
                      <div
                        key={i}
                        className="w-[2px] rounded-full bg-white/45"
                        style={{ height: '4px', animation: `wave ${dur} ease-in-out ${i * 0.1}s infinite alternate` }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-[10px] text-white/[0.28] mt-[1px]">
                {activeCount > 0 ? `${activeCount} sound${activeCount !== 1 ? 's' : ''} playing` : 'All sounds paused'}
              </p>
            </div>
          </div>
          <button
            onClick={() => dispatch({ type: 'CLOSE_ALL' })}
            className="w-[27px] h-[27px] rounded-[9px] bg-white/[0.055] border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
            aria-label="Close mixer"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-[13px] py-[13px] flex flex-col gap-[7px]">
          {activeCount > 0 && (
            <button
              onClick={() => dispatch({ type: 'STOP_ALL' })}
              className="w-full flex items-center justify-center gap-[6px] py-[8px] rounded-[10px] border border-white/[0.08] bg-white/[0.04] text-[11px] font-medium text-white/45 hover:bg-white/[0.07] hover:text-white/65 hover:border-white/13 transition-all duration-200 focus-visible:outline-none active:scale-[0.99]"
              aria-label="Stop all sounds"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <rect x="4" y="4" width="16" height="16" rx="2" />
              </svg>
              Stop all sounds
            </button>
          )}

          {SOUND_CONFIGS.map((cfg, i) => (
            <SoundCard
              key={cfg.id}
              soundId={cfg.id}
              sound={state.sounds[cfg.id]}
              index={i}
              dispatch={dispatch}
            />
          ))}

          <div className="border-t border-white/[0.055] pt-[13px] mt-[3px]">
            <PresetsSection
              presets={state.presets}
              sounds={state.sounds}
              dispatch={dispatch}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/[0.05] flex-shrink-0">
          <p className="text-[10px] text-white/22 text-center">
            Press{' '}
            <kbd className="bg-white/[0.07] border border-white/10 rounded px-[5px] py-[1px] text-[8px] font-mono text-white/36">M</kbd>
            {' '}to toggle ·{' '}
            <kbd className="bg-white/[0.07] border border-white/10 rounded px-[5px] py-[1px] text-[8px] font-mono text-white/36">Esc</kbd>
            {' '}to close
          </p>
        </div>
      </aside>
    </>
  );
}