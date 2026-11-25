// import { Enemy } from '../types';
// import { CHAR_W, CHAR_H } from '../constants';

// export const drawCharacter = (
//   ctx: CanvasRenderingContext2D,
//   sprite: HTMLImageElement,
//   W: number,
//   H: number
// ) => {
//   if (!sprite.complete) return;
//   const cx = W / 2 - CHAR_W / 2;
//   const cy = H / 2 - CHAR_H / 2 + 40;

//   // Draw full image (GIF handles its own animation)
//   ctx.imageSmoothingEnabled = false;
//   ctx.drawImage(sprite, cx, cy, CHAR_W, CHAR_H);
// };

// export const drawEnemy = (
//   ctx: CanvasRenderingContext2D,
//   sprite: HTMLImageElement,
//   enemy: Enemy
// ) => {
//   if (!sprite.complete) return;
//   ctx.save();
//   ctx.imageSmoothingEnabled = false;

//   // Shadow
//   ctx.fillStyle = 'rgba(0,0,0,0.3)';
//   ctx.beginPath();
//   ctx.ellipse(enemy.x, enemy.y + CHAR_H * 0.6, CHAR_W * 0.35, 6, 0, 0, Math.PI * 2);
//   ctx.fill();

//   // Flip based on direction
//   const movingLeft = Math.cos(enemy.angle) < 0;
//   if (movingLeft) {
//     ctx.translate(enemy.x + CHAR_W / 2, enemy.y);
//     ctx.scale(-1, 1);
//     // Draw full image centered (GIF handles its own animation)
//     ctx.drawImage(sprite, -CHAR_W / 2, 0, CHAR_W, CHAR_H);
//   } else {
//     // Draw full image (GIF handles its own animation)
//     ctx.drawImage(sprite, enemy.x - CHAR_W / 2, enemy.y, CHAR_W, CHAR_H);
//   }

//   // Red overlay tint
//   ctx.globalCompositeOperation = 'multiply';
//   ctx.fillStyle = 'rgba(255,80,80,0.5)';
//   ctx.fillRect(enemy.x - CHAR_W / 2, enemy.y, CHAR_W, CHAR_H);
//   ctx.globalCompositeOperation = 'source-over';

//   // HP bar
//   if (enemy.hp < enemy.maxHp) {
//     const bw = CHAR_W;
//     ctx.fillStyle = '#333';
//     ctx.fillRect(enemy.x - bw / 2, enemy.y - 10, bw, 5);
//     ctx.fillStyle = '#ff4444';
//     ctx.fillRect(enemy.x - bw / 2, enemy.y - 10, (bw * enemy.hp) / enemy.maxHp, 5);
//   }
//   ctx.restore();
// };
