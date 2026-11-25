'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '@/app/context/GameContext';

const avatarFlappyGifs: Record<string, string> = {
  '1': '/monkey/monkeyRunside.gif',
  '2': '/caveman/cavemanSideRun.gif',
  '3': '/knight/knightSideRun.gif',
  '4': '/worker/officeRunSide.gif',
  '5': '/cyberman/cyberRunSide.gif',
};

const GW = 400,
  GH = 600,
  PIPE_W = 52,
  GAP = 155,
  B_GRAV = 0.18,
  B_JUMP = -4.2,
  B_SPEED = 1.1,
  B_INT = 2200,
  SPD_STEP = 30;
function drawPipe(
  ctx: CanvasRenderingContext2D,
  x: number,
  tH: number,
  bY: number,
) {
  const c = 16;
  for (let p = 0; p < tH - c; p += 4) {
    ctx.fillStyle = p % 8 === 0 ? '#2d8a4e' : '#34a853';
    ctx.fillRect(x + 4, p, PIPE_W - 8, 4);
    ctx.fillStyle = '#1e6b3a';
    ctx.fillRect(x, p, 4, 4);
    ctx.fillRect(x + PIPE_W - 4, p, 4, 4);
  }
  ctx.fillStyle = '#2d8a4e';
  ctx.fillRect(x - 4, tH - c, PIPE_W + 8, c);
  ctx.fillStyle = '#5cdb7f';
  ctx.fillRect(x + 4, tH - c + 2, PIPE_W - 12, 4);
  ctx.fillStyle = '#2d8a4e';
  ctx.fillRect(x - 4, bY, PIPE_W + 8, c);
  ctx.fillStyle = '#5cdb7f';
  ctx.fillRect(x + 4, bY + 2, PIPE_W - 12, 4);
  for (let p = bY + c; p < GH; p += 4) {
    ctx.fillStyle = p % 8 === 0 ? '#2d8a4e' : '#34a853';
    ctx.fillRect(x + 4, p, PIPE_W - 8, 4);
    ctx.fillStyle = '#1e6b3a';
    ctx.fillRect(x, p, 4, 4);
    ctx.fillRect(x + PIPE_W - 4, p, 4, 4);
  }
}
function drawGround(ctx: CanvasRenderingContext2D, o: number) {
  ctx.fillStyle = '#8B6914';
  ctx.fillRect(0, GH - 40, GW, 40);
  ctx.fillStyle = '#5cdb7f';
  ctx.fillRect(0, GH - 40, GW, 8);
  ctx.fillStyle = '#34a853';
  for (let i = -1; i < GW / 12 + 2; i++)
    ctx.fillRect(i * 12 + (o % 12), GH - 44, 8, 4);
}
function drawClouds(ctx: CanvasRenderingContext2D, o: number) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  [
    [50, 60, 60],
    [200, 100, 80],
    [340, 40, 50],
    [150, 150, 40],
  ].forEach(([cx, cy, cw]) => {
    const x = ((((cx - o * 0.2) % (GW + 100)) + GW + 100) % (GW + 100)) - 50;
    ctx.beginPath();
    ctx.arc(x, cy, cw / 3, 0, Math.PI * 2);
    ctx.arc(x + cw / 4, cy - cw / 6, cw / 3.5, 0, Math.PI * 2);
    ctx.arc(x + cw / 2, cy, cw / 4, 0, Math.PI * 2);
    ctx.fill();
  });
}
function drawStars(ctx: CanvasRenderingContext2D) {
  [
    [30, 20],
    [80, 50],
    [150, 30],
    [220, 70],
    [280, 25],
    [350, 55],
    [60, 90],
    [190, 85],
    [320, 45],
    [100, 110],
    [250, 100],
    [370, 80],
  ].forEach(([sx, sy]) => {
    ctx.fillStyle = `rgba(255,255,255,${0.2 + Math.sin(Date.now() / 800 + sx) * 0.15})`;
    ctx.fillRect(sx, sy, 2, 2);
  });
}

interface Props {
  onExit: () => void;
  onGameComplete?: (score: number) => void;
}

function drawAvatarOnCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  rot = 0,
) {
  if (!img) return;
  const sz = 64;
  ctx.save();
  ctx.translate(x + sz / 2, y + sz / 2);
  ctx.rotate(rot);
  ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
  ctx.restore();
}

export default function FlappyPixel({ onExit, onGameComplete }: Props) {
  const { currentAvatar } = useGame();
  const imgRef = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const img = new Image();
    img.src = avatarFlappyGifs[currentAvatar.id] ?? currentAvatar.image;
    imgRef.current = img;
  }, [currentAvatar.id]);
  // const[scr,setScr]=useState<'game'>('game');
  const cvRef = useRef<HTMLCanvasElement>(null);
  const [, setGs] = useState<'menu' | 'playing' | 'dead'>('menu');
  const [, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const sRef = useRef<'menu' | 'playing' | 'dead'>('menu');
  const lpRef = useRef<number | null>(null);
  const gRef = useRef({
    birdY: GH / 2,
    vel: 0,
    pipes: [] as any[],
    score: 0,
    gOff: 0,
    lastP: 0,
    frame: 0,
  });

  const reset = () => {
    const g = gRef.current;
    g.birdY = GH / 2 - 20;
    g.vel = 0;
    g.pipes = [];
    g.score = 0;
    g.lastP = Date.now();
    g.frame = 0;
  };

  const jump = useCallback(() => {
    if (sRef.current === 'menu') {
      reset();
      sRef.current = 'playing';
      setGs('playing');
      gRef.current.vel = B_JUMP;
      startLoop();
    } else if (sRef.current === 'playing') {
      gRef.current.vel = B_JUMP;
    } else if (sRef.current === 'dead') {
      reset();
      sRef.current = 'playing';
      setGs('playing');
      setScore(0);
      gRef.current.vel = B_JUMP;
      startLoop();
    }
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', h);
    drawMenu();
    return () => {
      window.removeEventListener('keydown', h);
      if (lpRef.current) cancelAnimationFrame(lpRef.current);
    };
  }, [jump]);

  const drawMenu = () => {
    const c = cvRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const gr = ctx.createLinearGradient(0, 0, 0, GH);
    gr.addColorStop(0, '#0f0c29');
    gr.addColorStop(0.5, '#302b63');
    gr.addColorStop(1, '#24243e');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, GW, GH);
    drawStars(ctx);
    drawClouds(ctx, 0);
    drawGround(ctx, 0);
    drawAvatarOnCanvas(
      ctx,
      imgRef.current,
      GW / 2 - 24,
      GH / 2 - 65 + Math.sin(Date.now() / 400) * 12,
      Math.sin(Date.now() / 400) * 0.12,
    );
    ctx.fillStyle = '#FFD700';
    ctx.font = "bold 32px 'Courier New',monospace";
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 8;
    ctx.fillText('FLAPPY', GW / 2, 105);
    ctx.fillStyle = '#fff';
    ctx.fillText('PIXEL', GW / 2, 145);
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(Date.now() / 400) * 0.3})`;
    ctx.font = "13px 'Courier New',monospace";
    ctx.fillText('SPACE / TAP', GW / 2, GH - 80);
    if (best > 0) {
      ctx.fillStyle = '#FFD700';
      ctx.font = "12px 'Courier New',monospace";
      ctx.fillText(`🏆 ${best}`, GW / 2, GH - 60);
    }
    if (sRef.current === 'menu') requestAnimationFrame(drawMenu);
  };

  const startLoop = () => {
    const c = cvRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const loop = () => {
      if (sRef.current !== 'playing') return;
      const g = gRef.current;
      g.frame++;
      const lvl = Math.floor(g.score / SPD_STEP),
        sm = 1 + lvl * 0.15;
      g.vel += B_GRAV * sm;
      g.birdY += g.vel;
      g.gOff += B_SPEED * sm;
      if (Date.now() - g.lastP > Math.max(1200, B_INT / sm)) {
        g.pipes.push({
          x: GW + 10,
          topH: 80 + Math.random() * (GH - 80 - GAP - 80),
          passed: false,
        });
        g.lastP = Date.now();
      }
      g.pipes = g.pipes.filter((p: any) => p.x > -PIPE_W - 20);
      g.pipes.forEach((p: any) => {
        p.x -= B_SPEED * sm;
      });
      g.pipes.forEach((p: any) => {
        if (!p.passed && p.x + PIPE_W < GW / 2 - 16) {
          p.passed = true;
          g.score++;
          setScore(g.score);
        }
      });
      const bL = GW / 2 - 12,
        bR = bL + 24,
        bT = g.birdY + 6,
        bB = g.birdY + 32;
      if (bB >= GH - 40 || bT <= 0) {
        die();
        return;
      }
      for (const p of g.pipes) {
        if (
          bR > p.x - 4 &&
          bL < p.x + PIPE_W + 4 &&
          (bT < p.topH || bB > p.topH + GAP)
        ) {
          die();
          return;
        }
      }
      const gr = ctx.createLinearGradient(0, 0, 0, GH);
      if (g.score >= 10) {
        gr.addColorStop(0, '#0f0c29');
        gr.addColorStop(0.5, '#1a1a3e');
        gr.addColorStop(1, '#16213e');
      } else {
        gr.addColorStop(0, '#87CEEB');
        gr.addColorStop(0.6, '#98D8E8');
        gr.addColorStop(1, '#78B8D0');
      }
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, GW, GH);
      if (g.score >= 10) drawStars(ctx);
      drawClouds(ctx, g.gOff);
      g.pipes.forEach((p: any) => drawPipe(ctx, p.x, p.topH, p.topH + GAP));
      drawGround(ctx, g.gOff);
      const rot = Math.max(-0.35, Math.min(g.vel * 0.055, 1));
      drawAvatarOnCanvas(ctx, imgRef.current, GW / 2 - 24, g.birdY, rot);
      ctx.fillStyle = '#fff';
      ctx.font = "bold 28px 'Courier New',monospace";
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 6;
      ctx.fillText(String(g.score), GW / 2, 45);
      ctx.shadowBlur = 0;
      if (lvl > 0) {
        ctx.fillStyle = '#FF6B6B';
        ctx.font = "bold 11px 'Courier New',monospace";
        ctx.fillText(`🔥 x${sm.toFixed(1)}`, GW / 2, 65);
      }
      lpRef.current = requestAnimationFrame(loop);
    };
    lpRef.current = requestAnimationFrame(loop);
  };

  const die = () => {
    sRef.current = 'dead';
    setGs('dead');
    const finalScore = gRef.current.score;
    if (finalScore > best) setBest(finalScore);
    if (onGameComplete) onGameComplete(finalScore);
    if (lpRef.current) cancelAnimationFrame(lpRef.current);
    drawDead();
  };

  const drawDead = () => {
    const c = cvRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const g = gRef.current;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, GW, GH);
    ctx.fillStyle = 'rgba(20,20,40,0.92)';
    const pw = 260,
      ph = 220,
      px = (GW - pw) / 2,
      py = (GH - ph) / 2 - 20;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 12);
    ctx.fill();
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawAvatarOnCanvas(ctx, imgRef.current, GW / 2 - 24, py + 15);
    ctx.fillStyle = '#e74c3c';
    ctx.font = "bold 18px 'Courier New',monospace";
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', GW / 2, py + 72);
    ctx.fillStyle = '#888';
    ctx.font = "12px 'Courier New',monospace";
    ctx.fillText('Оноо', GW / 2, py + 95);
    ctx.fillStyle = '#FFD700';
    ctx.font = "bold 36px 'Courier New',monospace";
    ctx.fillText(String(g.score), GW / 2, py + 135);
    ctx.fillStyle = '#888';
    ctx.font = "12px 'Courier New',monospace";
    ctx.fillText(`Шилдэг: ${Math.max(g.score, best)}`, GW / 2, py + 160);
    // XP/Coin display
    const xp = g.score >= 30 ? 80 : g.score >= 15 ? 50 : g.score >= 5 ? 30 : 10;
    const coin = g.score >= 30 ? 25 : g.score >= 15 ? 15 : g.score >= 5 ? 8 : 3;
    ctx.fillStyle = '#a855f7';
    ctx.font = "bold 13px 'Courier New',monospace";
    ctx.fillText(`+${xp} XP  +${coin} 🪙`, GW / 2, py + 182);
    ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(Date.now() / 400) * 0.2})`;
    ctx.font = "12px 'Courier New',monospace";
    ctx.fillText('ДАХИН ТОГЛОХЫН ТУЛД ДАР', GW / 2, py + 205);
    if (sRef.current === 'dead') requestAnimationFrame(drawDead);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a1a] via-[#111133] to-[#1a0a2e] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[400px] mb-2">
        <button
          onClick={onExit}
          className="px-4 py-2 rounded-lg font-bold font-mono text-sm text-white bg-slate-700 hover:bg-slate-600 border border-slate-500 transition-all"
        >
          ← БУЦАХ
        </button>
      </div>
      <div
        className="rounded-xl overflow-hidden"
        style={{
          boxShadow: '0 0 40px rgba(255,215,0,0.1),0 8px 32px rgba(0,0,0,0.6)',
          border: '2px solid rgba(255,215,0,0.2)',
        }}
      >
        <canvas
          ref={cvRef}
          width={GW}
          height={GH}
          onClick={jump}
          onTouchStart={(e) => {
            e.preventDefault();
            jump();
          }}
          style={{
            display: 'block',
            cursor: 'pointer',
            maxWidth: '100%',
            height: 'auto',
          }}
        />
      </div>
      <p className="text-[#555] text-xs mt-3 font-mono">SPACE / TAP</p>
    </div>
  );
}
