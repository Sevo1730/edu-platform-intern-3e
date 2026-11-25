'use client';

// PuzzleGame.tsx
// Jigsaw puzzle game — overlay дээр ажилладаг, ambient апп-тай нийлүүлсэн

import React, {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type Difficulty = '3×3' | '4×4' | '5×5' | '6×6' | '8×8';
type GamePhase  = 'upload' | 'playing' | 'complete';

interface PuzzlePiece {
  id: number;
  correctCol: number;
  correctRow: number;
  x: number;
  y: number;
  locked: boolean;
  zIndex: number;
  srcX: number;
  srcY: number;
}

interface PuzzleConfig {
  cols: number;
  rows: number;
  pieceW: number;
  pieceH: number;
  boardW: number;
  boardH: number;
  srcPieceW: number;
  srcPieceH: number;
}

interface ActiveDrag {
  pieceId: number;
  offsetX: number;
  offsetY: number;
}

interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  pieces: PuzzlePiece[];
  config: PuzzleConfig | null;
  elapsed: number;
  imageUrl: string | null;
  imgNatW: number;
  imgNatH: number;
}

type Action =
  | { type: 'SET_IMAGE'; url: string; natW: number; natH: number }
  | { type: 'START_GAME'; difficulty: Difficulty }
  | { type: 'UPDATE_PIECE'; id: number; x: number; y: number }
  | { type: 'LOCK_PIECE'; id: number; x: number; y: number }
  | { type: 'LIFT_PIECE'; id: number; z: number }
  | { type: 'TICK' }
  | { type: 'COMPLETE' }
  | { type: 'RESTART' };

// ─── Constants ────────────────────────────────────────────────────────────────

const DIFFICULTY_GRIDS: Record<Difficulty, { cols: number; rows: number }> = {
  '3×3': { cols: 3, rows: 3 },
  '4×4': { cols: 4, rows: 4 },
  '5×5': { cols: 5, rows: 5 },
  '6×6': { cols: 6, rows: 6 },
  '8×8': { cols: 8, rows: 8 },
};

const MAX_BOARD  = 520;
const TRAY_W     = 164;
const TRAY_PAD   = 10;
const SNAP_RATIO = 0.38;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fisherYates<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function buildConfig(natW: number, natH: number, cols: number, rows: number): PuzzleConfig {
  const aspect = natW / natH;
  let boardW: number, boardH: number;
  if (aspect >= 1) { boardW = MAX_BOARD; boardH = Math.round(MAX_BOARD / aspect); }
  else             { boardH = MAX_BOARD; boardW = Math.round(MAX_BOARD * aspect); }
  boardW = Math.floor(boardW / cols) * cols;
  boardH = Math.floor(boardH / rows) * rows;
  return {
    cols, rows,
    pieceW: boardW / cols,
    pieceH: boardH / rows,
    boardW, boardH,
    srcPieceW: natW / cols,
    srcPieceH: natH / rows,
  };
}

function buildPieces(cfg: PuzzleConfig, containerH: number): PuzzlePiece[] {
  const pieces: PuzzlePiece[] = [];
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      pieces.push({
        id: r * cfg.cols + c,
        correctCol: c, correctRow: r,
        x: 0, y: 0,
        locked: false, zIndex: 1,
        srcX: c * cfg.srcPieceW,
        srcY: r * cfg.srcPieceH,
      });
    }
  }
  const shuffled = fisherYates(pieces);
  const trayLeft  = cfg.boardW + TRAY_PAD;
  const trayRight = trayLeft + TRAY_W - cfg.pieceW - TRAY_PAD;
  const maxY      = containerH - cfg.pieceH - TRAY_PAD;
  return shuffled.map(p => ({
    ...p,
    x: trayLeft + Math.random() * Math.max(0, trayRight - trayLeft),
    y: TRAY_PAD  + Math.random() * Math.max(0, maxY - TRAY_PAD),
  }));
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

const INIT: GameState = {
  phase: 'upload', difficulty: '4×4', pieces: [],
  config: null, elapsed: 0, imageUrl: null, imgNatW: 0, imgNatH: 0,
};

let zCounter = 100;

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SET_IMAGE':
      return { ...state, imageUrl: action.url, imgNatW: action.natW, imgNatH: action.natH };

    case 'START_GAME': {
      const { cols, rows } = DIFFICULTY_GRIDS[action.difficulty];
      const cfg        = buildConfig(state.imgNatW, state.imgNatH, cols, rows);
      const containerH = Math.max(cfg.boardH, 400);
      return {
        ...state,
        phase: 'playing',
        difficulty: action.difficulty,
        config: cfg,
        pieces: buildPieces(cfg, containerH),
        elapsed: 0,
      };
    }

    case 'LIFT_PIECE':
      return { ...state, pieces: state.pieces.map(p => p.id === action.id ? { ...p, zIndex: action.z } : p) };

    case 'UPDATE_PIECE':
      return { ...state, pieces: state.pieces.map(p => p.id === action.id ? { ...p, x: action.x, y: action.y } : p) };

    case 'LOCK_PIECE':
      return { ...state, pieces: state.pieces.map(p => p.id === action.id ? { ...p, x: action.x, y: action.y, locked: true, zIndex: 0 } : p) };

    case 'TICK':
      return { ...state, elapsed: state.elapsed + 1 };

    case 'COMPLETE':
      return { ...state, phase: 'complete' };

    case 'RESTART':
      return { ...INIT, imageUrl: state.imageUrl, imgNatW: state.imgNatW, imgNatH: state.imgNatH };

    default:
      return state;
  }
}

// ─── Snap Sound ───────────────────────────────────────────────────────────────

function useSnapSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )();
    }
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const playSnap = useCallback(() => {
    try {
      const ctx  = getCtx();
      const size = Math.floor(ctx.sampleRate * 0.035);
      const buf  = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 4);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bpf = ctx.createBiquadFilter(); bpf.type = 'bandpass'; bpf.frequency.value = 1200; bpf.Q.value = 1.2;
      const gain = ctx.createGain(); const t = ctx.currentTime;
      gain.gain.setValueAtTime(0.55, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(bpf); bpf.connect(gain); gain.connect(ctx.destination);
      src.start(t); src.stop(t + 0.07);
    } catch (_) {}
  }, [getCtx]);

  const playComplete = useCallback(() => {
    try {
      const ctx = getCtx(); const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        const st = t + i * 0.11;
        g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.28, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.55);
        osc.connect(g); g.connect(ctx.destination); osc.start(st); osc.stop(st + 0.6);
      });
    } catch (_) {}
  }, [getCtx]);

  return { playSnap, playComplete };
}

// ─── PieceCanvas ──────────────────────────────────────────────────────────────

interface PieceCanvasProps {
  piece: PuzzlePiece;
  cfg: PuzzleConfig;
  img: HTMLImageElement;
  dragging: boolean;
  nearSnap: boolean;
  onPointerDown: (id: number, e: React.PointerEvent) => void;
}

const PieceCanvas = React.memo(function PieceCanvas({
  piece, cfg, img, dragging, nearSnap, onPointerDown,
}: PieceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, cfg.pieceW, cfg.pieceH);
    ctx.drawImage(img, piece.srcX, piece.srcY, cfg.srcPieceW, cfg.srcPieceH, 0, 0, cfg.pieceW, cfg.pieceH);

    // Bevel шингэн
    const grad = ctx.createLinearGradient(0, 0, cfg.pieceW * 0.5, cfg.pieceH * 0.5);
    grad.addColorStop(0, 'rgba(255,255,255,0.10)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cfg.pieceW, cfg.pieceH);

    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth   = 1;
    ctx.strokeRect(0.5, 0.5, cfg.pieceW - 1, cfg.pieceH - 1);
  }, [piece.srcX, piece.srcY, cfg, img]);

  return (
    <canvas
      ref={canvasRef}
      width={cfg.pieceW}
      height={cfg.pieceH}
      onPointerDown={e => { if (!piece.locked) onPointerDown(piece.id, e); }}
      style={{
        position: 'absolute',
        left: piece.x, top: piece.y,
        width: cfg.pieceW, height: cfg.pieceH,
        cursor: piece.locked ? 'default' : dragging ? 'grabbing' : 'grab',
        zIndex: piece.zIndex,
        borderRadius: 2,
        boxShadow: piece.locked
          ? 'none'
          : dragging
          ? '0 18px 48px rgba(0,0,0,0.75), 0 6px 16px rgba(0,0,0,0.55)'
          : nearSnap
          ? '0 0 0 2px rgba(120,200,255,0.6), 0 0 18px 4px rgba(100,180,255,0.32)'
          : '0 3px 10px rgba(0,0,0,0.5)',
        transform: dragging ? 'scale(1.045)' : 'scale(1)',
        filter: piece.locked ? 'brightness(1.06) saturate(1.05)' : 'none',
        transition: dragging
          ? 'box-shadow 0.08s, transform 0.08s'
          : 'box-shadow 0.22s, transform 0.15s, left 0.10s ease-out, top 0.10s ease-out',
        willChange: dragging ? 'left, top, transform' : 'auto',
        touchAction: 'none',
        userSelect: 'none',
      }}
    />
  );
});

// ─── BoardGhost ───────────────────────────────────────────────────────────────

function BoardGhost({ cfg, imageUrl }: { cfg: PuzzleConfig; imageUrl: string }) {
  const lines = useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let c = 1; c < cfg.cols; c++)
      out.push(<line key={`v${c}`} x1={c * cfg.pieceW} y1={0} x2={c * cfg.pieceW} y2={cfg.boardH} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />);
    for (let r = 1; r < cfg.rows; r++)
      out.push(<line key={`h${r}`} x1={0} y1={r * cfg.pieceH} x2={cfg.boardW} y2={r * cfg.pieceH} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />);
    return out;
  }, [cfg]);

  return (
    <div style={{
      position: 'absolute', left: 0, top: 0,
      width: cfg.boardW, height: cfg.boardH,
      borderRadius: 8,
      background: 'rgba(8,12,22,0.72)',
      border: '1px solid rgba(255,255,255,0.07)',
      overflow: 'hidden',
    }}>
      <img src={imageUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', opacity: 0.07, pointerEvents: 'none' }} />
      <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} width={cfg.boardW} height={cfg.boardH}>
        {lines}
      </svg>
    </div>
  );
}

// ─── UploadScreen ─────────────────────────────────────────────────────────────

interface UploadScreenProps {
  imageUrl: string | null;
  difficulty: Difficulty;
  onDifficultyChange: (d: Difficulty) => void;
  onImageLoaded: (url: string, natW: number, natH: number) => void;
  onStart: () => void;
}

function UploadScreen({ imageUrl, difficulty, onDifficultyChange, onImageLoaded, onStart }: UploadScreenProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [over, setOver]     = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr]       = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) { setErr('Зөвхөн зураг оруулна уу.'); return; }
    setErr(null); setLoading(true);
    try {
      const objUrl = URL.createObjectURL(file);
      const img    = new Image();
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(); img.src = objUrl; });
      const MAX = 1200;
      let w = img.naturalWidth, h = img.naturalHeight;
      if (w > MAX || h > MAX) { const r = Math.min(MAX / w, MAX / h); w = Math.floor(w * r); h = Math.floor(h * r); }
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(objUrl);
      const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(), 'image/jpeg', 0.92));
      onImageLoaded(URL.createObjectURL(blob), w, h);
    } catch { setErr('Зураг ачаалахад алдаа гарлаа.'); }
    finally { setLoading(false); }
  }, [onImageLoaded]);

  const DIFFS: Difficulty[] = ['3×3', '4×4', '5×5', '6×6', '8×8'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '32px 24px', maxWidth: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 300, fontSize: 28, color: 'rgba(255,255,255,0.88)', marginBottom: 6 }}>
          Jigsaw Puzzle
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
          Зураг оруулаад эхэл
        </div>
      </div>

      {/* Drop zone */}
      <div
        role="button" tabIndex={0}
        onClick={() => fileRef.current?.click()}
        onKeyDown={e => e.key === 'Enter' && fileRef.current?.click()}
        onDrop={e => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) processFile(f); }}
        onDragOver={e => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        style={{
          width: '100%', minHeight: 154,
          border: `1.5px dashed ${over ? 'rgba(120,200,255,0.6)' : 'rgba(255,255,255,0.12)'}`,
          borderRadius: 14,
          background: over ? 'rgba(120,200,255,0.05)' : 'rgba(255,255,255,0.025)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
          cursor: 'pointer', transition: 'all 0.2s', padding: 24, outline: 'none',
        }}
      >
        {loading ? (
          <svg width="28" height="28" viewBox="0 0 28 28" style={{ animation: 'pzSpin 0.75s linear infinite' }}>
            <style>{`@keyframes pzSpin{to{transform:rotate(360deg);transform-origin:14px 14px}}`}</style>
            <circle cx="14" cy="14" r="10" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5"/>
            <path d="M14 4 A10 10 0 0 1 24 14" fill="none" stroke="rgba(120,200,255,0.7)" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
        ) : imageUrl ? (
          <>
            <img src={imageUrl} alt="Preview" style={{ maxWidth: 180, maxHeight: 100, objectFit: 'contain', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Өөр зураг сонгох</span>
          </>
        ) : (
          <>
            <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
              <rect x="3" y="3" width="13" height="13" rx="2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <rect x="22" y="3" width="13" height="13" rx="2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <rect x="3" y="22" width="13" height="13" rx="2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <rect x="22" y="22" width="13" height="13" rx="2" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <circle cx="19" cy="9.5" r="2.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <circle cx="9.5" cy="19" r="2.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <circle cx="28.5" cy="19" r="2.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
              <circle cx="19" cy="28.5" r="2.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" fill="none"/>
            </svg>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>Зургаа энд чирж хий</span>
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>эсвэл дарж файл сонго · JPG · PNG · WebP</span>
          </>
        )}
      </div>

      {err && <p style={{ fontSize: 11, color: 'rgba(255,100,100,0.8)', textAlign: 'center' }}>⚠ {err}</p>}

      {/* Difficulty */}
      <div style={{ width: '100%' }}>
        <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8 }}>
          Хүндрэл
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {DIFFS.map(d => (
            <button key={d} onClick={() => onDifficultyChange(d)} style={{
              flex: 1, padding: '7px 4px', borderRadius: 8,
              border: `1px solid ${d === difficulty ? 'rgba(120,200,255,0.45)' : 'rgba(255,255,255,0.09)'}`,
              background: d === difficulty ? 'rgba(120,200,255,0.10)' : 'rgba(255,255,255,0.03)',
              color: d === difficulty ? 'rgba(120,200,255,0.9)' : 'rgba(255,255,255,0.38)',
              fontSize: 11, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
            }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {imageUrl && (
        <button onClick={onStart} style={{
          width: '100%', padding: '12px 0', borderRadius: 10, border: '1px solid rgba(120,200,255,0.22)',
          background: 'linear-gradient(135deg, rgba(120,200,255,0.22), rgba(80,140,255,0.18))',
          color: 'rgba(255,255,255,0.9)', fontFamily: 'Georgia, serif', fontStyle: 'italic',
          fontWeight: 600, fontSize: 17, cursor: 'pointer',
          boxShadow: '0 0 28px rgba(100,170,255,0.18)', transition: 'all 0.2s',
        }}>
          Эхлэх
        </button>
      )}

      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
    </div>
  );
}

// ─── CompleteScreen ───────────────────────────────────────────────────────────

function CompleteScreen({
  elapsed, difficulty, imageUrl, totalPieces, onRestart, onNewImage,
}: {
  elapsed: number; difficulty: Difficulty; imageUrl: string | null;
  totalPieces: number; onRestart: () => void; onNewImage: () => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '32px 24px', maxWidth: 380, margin: '0 auto', textAlign: 'center' }}>
      <svg width="80" height="80" viewBox="0 0 80 80" style={{ animation: 'pzSpin 8s linear infinite' }}>
        <style>{`@keyframes pzSpin{to{transform:rotate(360deg);transform-origin:40px 40px}}`}</style>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={40 + Math.cos(a) * 32} cy={40 + Math.sin(a) * 32} r={3}
            fill={['rgba(120,200,255,0.7)', 'rgba(255,200,80,0.7)', 'rgba(120,255,160,0.7)'][i % 3]} />;
        })}
        <circle cx="40" cy="40" r="22" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
      </svg>

      <div>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 34, fontStyle: 'italic', fontWeight: 300, color: 'rgba(255,255,255,0.9)', marginBottom: 6 }}>
          Дууслаа!
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          {difficulty} · {totalPieces} хэсэг
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '14px 32px' }}>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 4 }}>Хугацаа</div>
        <div style={{ fontFamily: 'monospace', fontSize: 32, color: 'rgba(120,200,255,0.9)', letterSpacing: '0.05em' }}>{fmtTime(elapsed)}</div>
      </div>

      {imageUrl && (
        <img src={imageUrl} alt="Completed" style={{
          maxWidth: 220, maxHeight: 160, objectFit: 'contain', borderRadius: 10,
          border: '1.5px solid rgba(120,200,255,0.35)', boxShadow: '0 8px 40px rgba(100,170,255,0.2)',
        }} />
      )}

      <div style={{ display: 'flex', gap: 10, width: '100%' }}>
        <button onClick={onRestart} style={{
          flex: 1, padding: '11px 0', borderRadius: 9, border: 'none',
          background: 'linear-gradient(135deg, rgba(120,200,255,0.22), rgba(80,140,255,0.18))',
          color: 'rgba(255,255,255,0.88)', fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, fontWeight: 600, cursor: 'pointer',
        }}>
          Дахин тоглох
        </button>
        <button onClick={onNewImage} style={{
          flex: 1, padding: '11px 0', borderRadius: 9, border: '1px solid rgba(255,255,255,0.09)',
          background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer',
        }}>
          Шинэ зураг
        </button>
      </div>
    </div>
  );
}

// ─── Header button style ──────────────────────────────────────────────────────

function hBtn(active: boolean): React.CSSProperties {
  return {
    padding: '5px 12px', borderRadius: 18,
    border: `1px solid ${active ? 'rgba(120,200,255,0.35)' : 'rgba(255,255,255,0.09)'}`,
    background: active ? 'rgba(120,200,255,0.10)' : 'rgba(255,255,255,0.04)',
    color: active ? 'rgba(120,200,255,0.9)' : 'rgba(255,255,255,0.45)',
    fontSize: 11, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
  };
}

// ─── PuzzleGame (main export) ─────────────────────────────────────────────────

export interface PuzzleGameProps {
  onClose: () => void;
}

export function PuzzleGame({ onClose }: PuzzleGameProps) {
  const [state, dispatch]     = useReducer(reducer, INIT);
  const containerRef          = useRef<HTMLDivElement>(null);
  const activeDragRef         = useRef<ActiveDrag | null>(null);
  const [draggingId, setDraggingId]   = useState<number | null>(null);
  const [nearSnapId, setNearSnapId]   = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const imgElRef              = useRef<HTMLImageElement | null>(null);
  const [imgReady, setImgReady]       = useState(false);
  const timerRef              = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef          = useRef(false);
  const { playSnap, playComplete } = useSnapSound();

  // Зураг ачаалах
  useEffect(() => {
    if (!state.imageUrl) return;
    setImgReady(false);
    const img = new Image();
    img.onload = () => { imgElRef.current = img; setImgReady(true); };
    img.src = state.imageUrl;
  }, [state.imageUrl]);

  // Таймер
  useEffect(() => {
    if (state.phase === 'playing') {
      completedRef.current = false;
      timerRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state.phase]);

  const containerH = state.config ? Math.max(state.config.boardH, 400) : 400;

  // ── Drag ────────────────────────────────────────────────────────────────────

  const handlePointerDown = useCallback((pieceId: number, e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const piece = state.pieces.find(p => p.id === pieceId);
    if (!piece || piece.locked) return;
    zCounter++;
    dispatch({ type: 'LIFT_PIECE', id: pieceId, z: zCounter });
    const rect = containerRef.current!.getBoundingClientRect();
    activeDragRef.current = { pieceId, offsetX: e.clientX - rect.left - piece.x, offsetY: e.clientY - rect.top - piece.y };
    setDraggingId(pieceId);
  }, [state.pieces]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const drag = activeDragRef.current;
    if (!drag || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - drag.offsetX;
    const y = e.clientY - rect.top  - drag.offsetY;
    dispatch({ type: 'UPDATE_PIECE', id: drag.pieceId, x, y });

    if (state.config) {
      const piece = state.pieces.find(p => p.id === drag.pieceId);
      if (piece) {
        const cx = piece.correctCol * state.config.pieceW;
        const cy = piece.correctRow * state.config.pieceH;
        const thr = Math.min(state.config.pieceW, state.config.pieceH) * SNAP_RATIO;
        setNearSnapId(Math.abs(x - cx) <= thr && Math.abs(y - cy) <= thr ? drag.pieceId : null);
      }
    }
  }, [state.pieces, state.config]);

  const handlePointerUp = useCallback(() => {
    const drag = activeDragRef.current;
    if (!drag || !state.config) { activeDragRef.current = null; setDraggingId(null); setNearSnapId(null); return; }

    const piece = state.pieces.find(p => p.id === drag.pieceId);
    if (!piece) { activeDragRef.current = null; setDraggingId(null); setNearSnapId(null); return; }

    const cx  = piece.correctCol * state.config.pieceW;
    const cy  = piece.correctRow * state.config.pieceH;
    const thr = Math.min(state.config.pieceW, state.config.pieceH) * SNAP_RATIO;

    if (Math.abs(piece.x - cx) <= thr && Math.abs(piece.y - cy) <= thr) {
      dispatch({ type: 'LOCK_PIECE', id: drag.pieceId, x: cx, y: cy });
      playSnap();

      const newLocked = state.pieces.filter(p => p.locked).length + 1;
      if (newLocked === state.pieces.length && !completedRef.current) {
        completedRef.current = true;
        setTimeout(() => { playComplete(); dispatch({ type: 'COMPLETE' }); }, 180);
      }
    }

    activeDragRef.current = null;
    setDraggingId(null);
    setNearSnapId(null);
  }, [state.config, state.pieces, playSnap, playComplete]);

  // Escape товч
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const lockedCount  = state.pieces.filter(p => p.locked).length;
  const totalPieces  = state.config ? state.config.cols * state.config.rows : 0;
  const progressPct  = totalPieces > 0 ? Math.round((lockedCount / totalPieces) * 100) : 0;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', flexDirection: 'column', background: 'rgba(6,9,16,0.93)', backdropFilter: 'blur(28px)' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,12,22,0.6)', flexShrink: 0 }}>

        {/* Гарчиг */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1.2" stroke="rgba(120,200,255,0.6)" strokeWidth="1.2" fill="none"/>
            <rect x="11" y="1" width="6" height="6" rx="1.2" stroke="rgba(120,200,255,0.6)" strokeWidth="1.2" fill="none"/>
            <rect x="1" y="11" width="6" height="6" rx="1.2" stroke="rgba(120,200,255,0.6)" strokeWidth="1.2" fill="none"/>
            <rect x="11" y="11" width="6" height="6" rx="1.2" stroke="rgba(120,200,255,0.6)" strokeWidth="1.2" fill="none"/>
          </svg>
          <span style={{ fontFamily: 'Georgia, serif', fontSize: 15, fontStyle: 'italic', color: 'rgba(255,255,255,0.7)' }}>Jigsaw</span>
        </div>

        {/* Тоглож байх үед хяналтууд */}
        {state.phase === 'playing' && state.config && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Таймер */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '5px 12px' }}>
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <circle cx="5.5" cy="5.5" r="4.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1"/>
                <line x1="5.5" y1="2.5" x2="5.5" y2="5.5" stroke="rgba(120,200,255,0.7)" strokeWidth="1" strokeLinecap="round"/>
                <line x1="5.5" y1="5.5" x2="7.5" y2="6.6" stroke="rgba(120,200,255,0.7)" strokeWidth="1" strokeLinecap="round"/>
              </svg>
              <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.05em' }}>
                {fmtTime(state.elapsed)}
              </span>
            </div>

            {/* Progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div style={{ width: 90, height: 3, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, rgba(100,180,255,0.7), rgba(120,220,180,0.7))', borderRadius: 2, transition: 'width 0.3s' }} />
              </div>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap' }}>{lockedCount}/{totalPieces}</span>
            </div>

            <button onClick={() => setShowPreview(v => !v)} style={hBtn(showPreview)}>
              {showPreview ? 'Нуух' : 'Харах'}
            </button>
            <button onClick={() => dispatch({ type: 'RESTART' })} style={hBtn(false)}>Дахин эхлэх</button>
            <button onClick={() => dispatch({ type: 'RESTART' })} style={hBtn(false)}>Шинэ зураг</button>
          </div>
        )}

        {/* Хаах */}
        <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 9, border: '1px solid rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label="Close">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 24 }}>

        {/* UPLOAD */}
        {state.phase === 'upload' && (
          <div style={{ width: '100%', maxWidth: 400 }}>
            <UploadScreen
              imageUrl={state.imageUrl}
              difficulty={state.difficulty}
              onDifficultyChange={d => {
                // Зөвхөн difficulty солих — START_GAME биш
                dispatch({ type: 'RESTART' });
                // difficulty-г RESTART дараа тохируулна
                setTimeout(() => dispatch({ type: 'START_GAME', difficulty: d }), 0);
              }}
              onImageLoaded={(url, natW, natH) => dispatch({ type: 'SET_IMAGE', url, natW, natH })}
              onStart={() => dispatch({ type: 'START_GAME', difficulty: state.difficulty })}
            />
          </div>
        )}

        {/* PLAYING */}
        {state.phase === 'playing' && state.config && imgReady && imgElRef.current && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

            {/* Preview modal */}
            {showPreview && state.imageUrl && (
              <div onClick={() => setShowPreview(false)} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div onClick={e => e.stopPropagation()} style={{ background: 'rgba(8,12,22,0.96)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 16, maxWidth: '88vw', maxHeight: '88vh', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.18em', textTransform: 'uppercase', textAlign: 'center' }}>Эх зураг</div>
                  <img src={state.imageUrl} alt="Reference" style={{ maxWidth: '80vw', maxHeight: '72vh', objectFit: 'contain', borderRadius: 8 }} />
                  <button onClick={() => setShowPreview(false)} style={{ ...hBtn(false), alignSelf: 'center' }}>Хаах</button>
                </div>
              </div>
            )}

            {/* Main container: board + tray */}
            <div
              ref={containerRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{ position: 'relative', width: state.config.boardW + TRAY_W + TRAY_PAD * 2, height: containerH, touchAction: 'none', userSelect: 'none' }}
            >
              {/* Board */}
              <BoardGhost cfg={state.config} imageUrl={state.imageUrl!} />

              {/* Tray */}
              <div style={{ position: 'absolute', left: state.config.boardW + TRAY_PAD, top: 0, width: TRAY_W, height: containerH, background: 'rgba(255,255,255,0.022)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8 }}>
                <div style={{ position: 'absolute', top: 8, left: 0, right: 0, textAlign: 'center', fontSize: 9, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.2em', textTransform: 'uppercase', pointerEvents: 'none' }}>
                  Хэсгүүд
                </div>
              </div>

              {/* Pieces */}
              {state.pieces.map(piece => (
                <PieceCanvas
                  key={piece.id}
                  piece={piece}
                  cfg={state.config!}
                  img={imgElRef.current!}
                  dragging={draggingId === piece.id}
                  nearSnap={nearSnapId === piece.id}
                  onPointerDown={handlePointerDown}
                />
              ))}
            </div>
          </div>
        )}

        {/* COMPLETE */}
        {state.phase === 'complete' && (
          <div style={{ width: '100%', maxWidth: 400 }}>
            <CompleteScreen
              elapsed={state.elapsed}
              difficulty={state.difficulty}
              imageUrl={state.imageUrl}
              totalPieces={totalPieces}
              onRestart={() => dispatch({ type: 'START_GAME', difficulty: state.difficulty })}
              onNewImage={() => dispatch({ type: 'RESTART' })}
            />
          </div>
        )}
      </div>
    </div>
  );
}