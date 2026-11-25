// import {
//   COLOR_PRIMARY,
//   COLOR_DANGER,
//   COLOR_FIRE,
//   FONT_FAMILY,
//   MAX_HEALTH,
//   MAX_AMMO,
// } from '../constants';

// export const drawHUD = (
//   ctx: CanvasRenderingContext2D,
//   W: number,
//   H: number,
//   score: number,
//   wave: number,
//   health: number,
//   ammo: number,
//   reloading: boolean,
//   reloadTimer: number,
//   playerX: number,
//   playerY: number
// ) => {
//   ctx.save();
//   ctx.font = `bold 11px ${FONT_FAMILY}`;

//   // Score and Wave (top left)
//   ctx.fillStyle = COLOR_PRIMARY;
//   ctx.shadowColor = COLOR_PRIMARY;
//   ctx.shadowBlur = 8;
//   ctx.fillText(`SCORE: ${score}`, 20, 36);
//   ctx.fillText(`WAVE: ${wave}`, 20, 58);

//   // Health and Ammo above player character
//   const hudX = playerX - 40;
//   const hudY = playerY - 50;

//   // Health (hearts)
//   for (let i = 0; i < MAX_HEALTH; i++) {
//     ctx.fillStyle = i < health ? COLOR_DANGER : '#333';
//     ctx.shadowColor = i < health ? COLOR_DANGER : 'transparent';
//     ctx.shadowBlur = i < health ? 6 : 0;
//     ctx.fillText('♥', hudX + i * 16, hudY);
//   }

//   // Ammo (below hearts)
//   ctx.shadowBlur = 0;
//   ctx.fillStyle = 'rgba(0,255,180,0.5)';
//   ctx.font = `bold 9px ${FONT_FAMILY}`;
//   ctx.fillText('AMMO', hudX, hudY + 14);
//   for (let i = 0; i < MAX_AMMO; i++) {
//     ctx.fillStyle = i < ammo ? '#ffdd00' : '#333';
//     ctx.fillRect(hudX + i * 9, hudY + 16, 7, 10);
//   }

//   // Reload indicator (bottom center)
//   if (reloading) {
//     ctx.fillStyle = COLOR_FIRE;
//     ctx.shadowColor = COLOR_FIRE;
//     ctx.shadowBlur = 10;
//     ctx.font = `bold 14px ${FONT_FAMILY}`;
//     ctx.fillText('RELOADING...', W / 2 - 60, H - 60);

//     // Reload bar
//     const progress = 1 - reloadTimer / 120;
//     ctx.fillStyle = '#333';
//     ctx.fillRect(W / 2 - 60, H - 48, 120, 6);
//     ctx.fillStyle = COLOR_FIRE;
//     ctx.fillRect(W / 2 - 60, H - 48, 120 * progress, 6);
//   }

//   ctx.restore();
// };

// export const drawWaveBanner = (
//   ctx: CanvasRenderingContext2D,
//   W: number,
//   H: number,
//   wave: number,
//   waveTimer: number
// ) => {
//   if (waveTimer > 0 && waveTimer > 100) {
//     const alpha = Math.min(1, (waveTimer - 100) / 40);
//     ctx.save();
//     ctx.globalAlpha = alpha;
//     ctx.fillStyle = COLOR_ACCENT;
//     ctx.font = `bold 52px ${FONT_FAMILY}`;
//     ctx.textAlign = 'center';
//     ctx.shadowColor = COLOR_ACCENT;
//     ctx.shadowBlur = 30;
//     ctx.fillText(`WAVE ${wave}`, W / 2, H / 2 - 20);
//     ctx.restore();
//   }
// };
