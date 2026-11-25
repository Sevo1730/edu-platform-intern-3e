import { GW, GH, COLS, CW, OB_H, CoinItem, Bot } from './gameConstants';

export function drawRoad(ctx: CanvasRenderingContext2D, off: number) {
  ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0, 0, GW, GH);
  ctx.fillStyle = '#ffffff07';
  for (let c = 0; c <= COLS; c++) ctx.fillRect(c * CW - 0.5, 0, 1, GH);
  ctx.fillStyle = '#ffffff05';
  for (let c = 0; c < COLS; c++)
    for (let y = off % 28; y < GH; y += 28) ctx.fillRect(c * CW + CW / 2 - 0.5, y, 1, 16);
  ctx.fillStyle = '#0d0d1a'; ctx.fillRect(0, GH - 8, GW, 8);
}

export function drawObstacle(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const pw = w * CW - 6;
  ctx.fillStyle = '#c0392b'; ctx.fillRect(x + 3, y, pw, OB_H);
  ctx.fillStyle = '#e74c3c'; ctx.fillRect(x + 3, y + 1, pw, 2);
  ctx.fillStyle = '#7b241c'; ctx.fillRect(x + 3, y + 4, pw, 1);
  ctx.fillStyle = '#ff9f9f';
  for (let i = 0; i < Math.floor(pw / 8); i++) ctx.fillRect(x + 6 + i * 8, y + 1, 2, 1);
}

export function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, type: CoinItem['type']) {
  const cx = x + CW / 2;

  if (type === 0) {
    // COIN — бөөрөнхий (circle)
    ctx.beginPath();
    ctx.arc(cx, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#f1c40f';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#f39c12';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 1, y - 1, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe97a';
    ctx.fill();
  } else if (type === 1) {
    // SHIELD — дөрвөлжин (square)
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(cx - 5, y - 5, 10, 10);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx - 3, y - 3, 6, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(cx - 2, y - 2, 2, 2);
  } else {
    // HEALTH — heart (зүрх)
    ctx.fillStyle = '#ef4444';
    // top-left bump
    ctx.beginPath();
    ctx.arc(cx - 2, y - 2, 3, Math.PI, 0);
    ctx.fill();
    // top-right bump
    ctx.beginPath();
    ctx.arc(cx + 2, y - 2, 3, Math.PI, 0);
    ctx.fill();
    // bottom triangle
    ctx.beginPath();
    ctx.moveTo(cx - 5, y);
    ctx.lineTo(cx + 5, y);
    ctx.lineTo(cx, y + 5);
    ctx.closePath();
    ctx.fill();
    // highlight
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(cx - 2, y - 3, 2, 2);
  }
}

export function drawShieldTimer(ctx: CanvasRenderingContext2D, shieldEndTime: number) {
  const remain = shieldEndTime - Date.now();
  if (remain <= 0) return;
  const alpha = remain < 3000 ? 0.4 + Math.sin(Date.now() / 100) * 0.4 : 0.9;
  ctx.fillStyle = `rgba(96,165,250,${alpha})`;
  ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(String(Math.ceil(remain / 1000)), GW / 2, 8);
  ctx.font = '7px monospace';
  ctx.fillStyle = `rgba(147,197,253,${alpha * 0.7})`;
  ctx.fillText('SHIELD', GW / 2, 38);
}

export function drawLane(canvas: HTMLCanvasElement, score: number, bots: Bot[], img: HTMLImageElement | null) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 284, H = 36;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0a0a14'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#ffffff08'; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(6, H / 2); ctx.lineTo(W - 6, H / 2); ctx.stroke();
  const maxS = Math.max(score, ...bots.filter(b => b.alive).map(b => b.score), 1);
  const px = 6 + (score / (maxS + 40)) * (W - 20);
  if (img && img.complete) ctx.drawImage(img, px - 6, 2, 12, 14);
  else { ctx.fillStyle = '#f39c12'; ctx.fillRect(px - 5, 3, 10, 12); }
  bots.filter(b => b.alive).forEach(b => {
    const bx = 6 + (b.score / (maxS + 40)) * (W - 20);
    ctx.fillStyle = b.color; ctx.fillRect(bx - 5, 22, 10, 12);
  });
}
