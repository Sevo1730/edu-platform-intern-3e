import { RefObject } from 'react';
import { GW, GH } from './gameConstants';

interface Hud { score: number; alive: number; xp: number; coins: number; }
interface PowerBar { shield: string; life: string; }

interface Props {
  canvasRef:    RefObject<HTMLCanvasElement | null>;
  laneRef:      RefObject<HTMLCanvasElement | null>;
  charImgRef:   RefObject<HTMLImageElement | null>;
  hud:          Hud;
  powerBar:     PowerBar;
  muted:        boolean;
  onToggleMute: () => void;
  onMoveLeft:   () => void;
  onMoveRight:  () => void;
  gameMode:     'solo' | 'multi';
}

export default function GameCanvas({ canvasRef, laneRef, charImgRef, hud, powerBar, muted, onToggleMute, onMoveLeft, onMoveRight, gameMode }: Props) {
  const HUD_ITEMS = gameMode === 'solo'
    ? (['SCORE', 'COINS'] as const)
    : (['SCORE', 'ALIVE', 'COINS'] as const);

  return (
    <div>
      <div className="bg-[#0a0a14] px-3 py-1 flex justify-between items-center border-b border-[#111]">
        {HUD_ITEMS.map(lbl => (
          <div key={lbl} className="text-center">
            <div className="text-[#333] text-[6px] tracking-tight mb-0.5">{lbl}</div>
            <div className="text-[11px] text-[#f39c12]">
              {hud[lbl.toLowerCase() as keyof Hud]}
            </div>
          </div>
        ))}
        <button
          onPointerDown={onToggleMute}
          className="flex items-center justify-center bg-[#1a1a2e] border border-[#2a2a3a] rounded w-7 h-7 cursor-pointer hover:border-[#f39c12] hover:bg-[#1e1e3a] active:scale-95 transition-all"
          title={muted ? 'Дуу асаах' : 'Дуу унтраах'}
        >
          {muted ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 5.5h2.5L8 2v12l-3.5-3.5H2V5.5Z" fill="#555" />
              <line x1="11" y1="5" x2="15" y2="11" stroke="#e74c3c" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="15" y1="5" x2="11" y2="11" stroke="#e74c3c" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 5.5h2.5L8 2v12l-3.5-3.5H2V5.5Z" fill="#f39c12" />
              <path d="M10 4.5c1.2 1 2 2.1 2 3.5s-.8 2.5-2 3.5" stroke="#f39c12" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              <path d="M12 2.5c2 1.5 3.2 3.2 3.2 5.5S14 12 12 13.5" stroke="#f39c12" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5" />
            </svg>
          )}
        </button>
      </div>

      <div className="bg-[#0a0a14] px-2 py-0.5 border-b border-[#0d0d0d]">
        <canvas ref={laneRef} width={284} height={36} />
      </div>

      {/* Canvas + GIF character overlay */}
      <div style={{ position: 'relative', width: GW, height: GH }}>
        <canvas ref={canvasRef} width={GW} height={GH} style={{ display: 'block' }} />
        <img
          ref={charImgRef}
          alt=""
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 44,
            height: 44,
            imageRendering: 'pixelated',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div className="bg-[#0a0a14] px-3 py-1 min-h-[20px] flex justify-between items-center border-t border-[#0d0d0d]">
        <span className="text-[7px] tracking-tight text-[#60a5fa]">{powerBar.shield}</span>
        <span className="text-[7px] tracking-tight text-[#e74c3c]">{powerBar.life}</span>
      </div>

      <div className="px-2 py-1 flex gap-1 bg-[#0d0d0d] border-t border-[#111]">
        <button
          className="flex-1 bg-[#1a1a2e] border border-[#2a2a3a] rounded-md text-[#aaa] text-base py-2 cursor-pointer active:bg-[#222240]"
          onPointerDown={onMoveLeft}
        >←</button>
        <button
          className="flex-1 bg-[#1a1a2e] border border-[#2a2a3a] rounded-md text-[#aaa] text-base py-2 cursor-pointer active:bg-[#222240]"
          onPointerDown={onMoveRight}
        >→</button>
      </div>
    </div>
  );
}
