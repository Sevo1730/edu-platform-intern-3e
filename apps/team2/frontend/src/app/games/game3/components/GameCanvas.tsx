// 'use client';

// import { useEffect, useRef } from 'react';
// import { drawBackground, drawCharacterShadow } from '../utils/rendering/background';
// import { drawCharacter, drawEnemy } from '../utils/rendering/characters';
// import { drawBullet, drawCrosshair } from '../utils/rendering/bullets';
// import { drawParticles } from '../utils/rendering/particles';
// import { drawHUD, drawWaveBanner } from '../utils/rendering/ui';
// import { GameState, HUDState } from '../utils/types';
// import { CHAR_W, CHAR_H } from '../utils/constants';

// interface GameCanvasProps {
//   canvasRef: React.RefObject<HTMLCanvasElement | null>;
//   gameState: React.MutableRefObject<GameState>;
//   playerSprite: HTMLImageElement;
//   enemySprite: HTMLImageElement;
//   onUpdate: (hud: HUDState) => void;
//   onGameOver: () => void;
//   running: boolean;
//   onUpdateGame: () => void;
// }

// export const GameCanvas = ({
//   canvasRef,
//   gameState,
//   playerSprite,
//   enemySprite,
//   onUpdate,
//   onGameOver,
//   onUpdateGame,
//   running,
// }: GameCanvasProps) => {
//   const prevHudRef = useRef<HUDState | null>(null);

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const ctx = canvas.getContext('2d');
//     if (!ctx) return;

//     let animId: number;
//     let gameOverTriggered = false;

//     const gameLoop = () => {
//       animId = requestAnimationFrame(gameLoop);
//       const state = gameState.current;
//       const W = canvas.width;
//       const H = canvas.height;

//       if (!state.running) {
//         ctx.fillStyle = '#000';
//         ctx.fillRect(0, 0, W, H);
//         return;
//       }

//       // Update game state
//       onUpdateGame();

//       // Render
//       drawBackground(ctx, W, H);

//       // Draw shadow
//       drawCharacterShadow(ctx, W, H);

//       // Draw particles
//       drawParticles(ctx, state.particles);

//       // Draw enemies
//       state.enemies.forEach((e) => drawEnemy(ctx, enemySprite, e));

//       // Draw bullets
//       state.bullets.forEach((b) => drawBullet(ctx, b));

//       // Draw player
//       drawCharacter(ctx, playerSprite, W, H);

//       // Draw UI
//       drawCrosshair(ctx, state.mouseX, state.mouseY);

//       // Calculate player position for HUD
//       const playerX = W / 2;
//       const playerY = H / 2 + 40;

//       drawHUD(
//         ctx,
//         W,
//         H,
//         state.score,
//         state.wave,
//         state.health,
//         state.ammo,
//         state.reloading,
//         state.reloadTimer,
//         playerX,
//         playerY
//       );
//       drawWaveBanner(ctx, W, H, state.wave, state.waveTimer);

//       // Update HUD state only if it changed
//       const currentHud = {
//         score: state.score,
//         wave: state.wave,
//         health: state.health,
//         ammo: state.ammo,
//         reloading: state.reloading,
//       };

//       if (
//         !prevHudRef.current ||
//         prevHudRef.current.score !== currentHud.score ||
//         prevHudRef.current.wave !== currentHud.wave ||
//         prevHudRef.current.health !== currentHud.health ||
//         prevHudRef.current.ammo !== currentHud.ammo ||
//         prevHudRef.current.reloading !== currentHud.reloading
//       ) {
//         prevHudRef.current = currentHud;
//         onUpdate(currentHud);
//       }

//       // Check if game over
//       if (state.health <= 0 && !gameOverTriggered) {
//         gameOverTriggered = true;
//         state.running = false;
//         onGameOver();
//       }
//     };

//     if (running) {
//       gameLoop();
//     }

//     return () => {
//       cancelAnimationFrame(animId);
//     };
//   }, [canvasRef, gameState, playerSprite, enemySprite, onUpdate, onGameOver, onUpdateGame, running]);

//   return (
//     <canvas
//       ref={canvasRef}
//       style={{ display: 'block', width: '100%', height: '100vh' }}
//     />
//   );
// };
