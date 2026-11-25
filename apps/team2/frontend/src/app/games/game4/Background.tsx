'use client';

// Background.tsx

import { useEffect, useRef, useState } from 'react';
import type { BackgroundId } from './types';
import { BG_CONFIGS } from './constants';
import { cn } from './utils';

// ── GIF Scene ─────────────────────────────────────────────────

function GifScene({ url }: { url: string }) {
  return (
    <img
      src={url}
      className="absolute inset-0 w-full h-full object-cover"
      alt=""
    />
  );
}

// ── Avatar → Chill image map ───────────────────────────────────

const CHILL_MAP: Record<string, string> = {
  '/monkey/monkeyAvatar.gif':     '/monkey/monkeyChill.gif',
  '/caveman/cavemanAvatar.gif':   '/caveman/cavemanChill.gif',
  '/knight/knightAvatar.gif':     '/knight/knightChill.gif',
  '/worker/officemanAvatar.gif':  '/worker/officeChill.gif',
  '/cyberman/cybermanAvatar.gif': '/cyberman/cyberChill.gif',
};

// ── Draggable Avatar (shop-оос сонгосон) ─────────────────────

function DraggableMonkey({ avatarSrc }: { avatarSrc: string }) {
  const [pos, setPos] = useState({ x: 300, y: 400 });
  const [dragging, setDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setDragging(true);
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging) return;
      setPos({ x: e.clientX - offset.current.x, y: e.clientY - offset.current.y });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging]);

  return (
    <img
      src={CHILL_MAP[avatarSrc] ?? avatarSrc}
      alt="avatar"
      onMouseDown={handleMouseDown}
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        width: 500,
        height: 500,
        userSelect: 'none',
        zIndex: 20,
        imageRendering: 'pixelated',
        pointerEvents: 'auto',
      }}
    />
  );
}

// ── Scene map ─────────────────────────────────────────────────

const SCENE_MAP: Record<BackgroundId, React.ComponentType | undefined> = {
  rain:      () => <GifScene url="https://wallpaperaccess.com/full/9142345.gif" />,
  fireplace: () => <GifScene url="https://cdn.pixabay.com/animation/2023/11/21/10/12/10-12-33-43_512.gif" />,
  nightsky:  () => <GifScene url="https://i.pinimg.com/originals/bb/33/98/bb33987c254c892ba6ab782efbd36c2f.gif" />,
  ocean:     () => <GifScene url="https://mir-s3-cdn-cf.behance.net/project_modules/fs/7c437491643371.5e3789ca6ce29.gif" />,
  snow:      () => <GifScene url="https://cdna.artstation.com/p/assets/images/images/035/368/336/original/thomas-jean-pierre-snowscape-anim.gif?1614783790" />,
  forest:    () => <GifScene url="https://giffiles.alphacoders.com/180/1808.gif" />,
  wind:      () => <GifScene url="https://giffiles.alphacoders.com/178/17821.gif" />,
};

// ── BackgroundScene ───────────────────────────────────────────

export function BackgroundScene({
  activeBg,
  avatarSrc,
}: {
  activeBg: BackgroundId;
  avatarSrc: string;
}) {
  const Scene = SCENE_MAP[activeBg];
  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      {Scene && (
        <div key={activeBg} className="absolute inset-0">
          <Scene />
        </div>
      )}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 38%, rgba(0,0,0,0.62) 100%)' }}
      />
      <div
        className="absolute inset-0 z-10 pointer-events-none opacity-[0.024] mix-blend-overlay"
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: '220px',
        }}
      />
      <DraggableMonkey avatarSrc={avatarSrc} />
    </div>
  );
}

// ── BgSelectorPanel ───────────────────────────────────────────

export function BgSelectorPanel({
  open,
  activeBg,
  dispatch,
}: {
  open: boolean;
  activeBg: BackgroundId;
  dispatch: React.Dispatch<import('./types').AppAction>;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[2px]"
          onClick={() => dispatch({ type: 'CLOSE_ALL' })}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed left-0 top-0 bottom-0 z-40 w-[248px] flex flex-col',
          'bg-[rgba(8,12,20,0.94)] border-r border-white/[0.08]',
          'backdrop-blur-[24px] shadow-[24px_0_64px_rgba(0,0,0,0.5)]',
          'transition-transform duration-[380ms]',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
        role="dialog"
        aria-modal="true"
        aria-label="Background selector"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/[0.055] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-[29px] h-[29px] rounded-[10px] bg-white/5 border border-white/[0.08] flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white/90">Backgrounds</p>
              <p className="text-[10px] text-white/[0.28] mt-[1px]">Choose your scene</p>
            </div>
          </div>
          <button
            onClick={() => dispatch({ type: 'CLOSE_ALL' })}
            className="w-[27px] h-[27px] rounded-[9px] bg-white/[0.055] border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
            aria-label="Close"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="grid grid-cols-2 gap-2">
            {BG_CONFIGS.map((bg) => {
              const isActive = activeBg === bg.id;
              return (
                <button
                  key={bg.id}
                  onClick={() => dispatch({ type: 'SET_BG', id: bg.id })}
                  className={cn(
                    'relative rounded-xl overflow-hidden text-left transition-all duration-200',
                    'border focus-visible:outline-none',
                    isActive
                      ? 'border-white/35 shadow-[0_0_0_1px_rgba(255,255,255,0.12)]'
                      : 'border-white/[0.08] hover:border-white/[0.18] hover:scale-[1.03]',
                  )}
                  style={{ aspectRatio: '4/3' }}
                  aria-label={`Select ${bg.label}`}
                  aria-pressed={isActive}
                >
                  <div className="absolute inset-0" style={{ background: bg.thumbBg }} />
                  <div className="absolute inset-0" style={{ background: bg.thumbAccent }} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-[5px] pt-4">
                    <p className="text-[10px] font-semibold text-white/90 leading-none">{bg.label}</p>
                    <p className="text-[8px] text-white/40 mt-[2px]">{bg.description}</p>
                  </div>
                  {isActive && (
                    <>
                      <div className="absolute top-[5px] right-[5px] w-[12px] h-[12px] rounded-full bg-white/92 flex items-center justify-center">
                        <div className="w-[5px] h-[5px] rounded-full bg-[#0a0c14]" />
                      </div>
                      <div className="absolute inset-0 rounded-xl border-2 border-white/38" />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/[0.05] flex-shrink-0">
          <p className="text-[10px] text-white/22 text-center">
            Press{' '}
            <kbd className="bg-white/[0.07] border border-white/10 rounded px-[5px] py-[1px] text-[8px] font-mono text-white/36">B</kbd>
            {' '}to toggle
          </p>
        </div>
      </aside>
    </>
  );
}