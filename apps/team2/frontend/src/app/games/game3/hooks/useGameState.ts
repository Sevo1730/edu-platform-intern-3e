// 'use client';

// import { useRef } from 'react';
// import { GameState } from '../utils/';
// import {
//   FRAME_COUNT,
//   CHAR_W,
//   CHAR_H,
//   MAX_AMMO,
//   MAX_HEALTH,
//   RELOAD_DURATION,
//   BULLET_SPEED,
//   SHOOT_RATE,
//   MIN_SPAWN_RATE,
//   BASE_SPAWN_RATE,
//   SPAWN_RATE_MULTIPLIER,
//   WAVE_CLEAR_SPAWN_DELAY,
//   ENEMIES_PER_WAVE,
//   KILL_SCORE_MULTIPLIER,
//   WAVE_CLEAR_BONUS_MULTIPLIER,
//   SPRITE_FRAME_DURATION,
//   ENEMY_FRAME_DURATION,
//   MUZZLE_FLASH_COUNT,
//   MUZZLE_FLASH_LIFE,
//   EXPLOSION_PARTICLE_COUNT,
//   EXPLOSION_PARTICLE_MIN_LIFE,
//   EXPLOSION_PARTICLE_MAX_LIFE,
//   PARTICLE_GRAVITY,
//   ENEMY_HP_BY_WAVE,
//   ENEMY_SPEED_BASE,
//   ENEMY_SPEED_WAVE_MULTIPLIER,
//   ENEMY_SPEED_RANDOM,
// } from '../utils/constants';
// import {
//   createMuzzleFlashParticles,
//   createExplosionParticles,
//   updateParticles,
// } from '../utils/rendering/particles';

// let idCounter = 0;

// export const useGameState = (canvasRef: React.RefObject<HTMLCanvasElement | null>) => {
//   const stateRef = useRef<GameState>({
//     running: false,
//     score: 0,
//     wave: 1,
//     health: MAX_HEALTH,
//     ammo: MAX_AMMO,
//     reloading: false,
//     reloadTimer: 0,
//     waveTimer: 0,
//     spawnTimer: 0,
//     animFrame: 0,
//     animTimer: 0,
//     enemies: [],
//     bullets: [],
//     particles: [],
//     mouseX: 0,
//     mouseY: 0,
//     shooting: false,
//     shootTimer: 0,
//   });

//   const startReload = () => {
//     const state = stateRef.current;
//     state.reloading = true;
//     state.reloadTimer = RELOAD_DURATION;
//   };

//   const spawnEnemy = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const state = stateRef.current;
//     const W = canvas.width;
//     const H = canvas.height;
//     const side = Math.floor(Math.random() * 4);
//     let x = 0;
//     let y = 0;

//     if (side === 0) {
//       x = Math.random() * W;
//       y = -CHAR_H;
//     } else if (side === 1) {
//       x = W + CHAR_H;
//       y = Math.random() * H;
//     } else if (side === 2) {
//       x = Math.random() * W;
//       y = H + CHAR_H;
//     } else {
//       x = -CHAR_H;
//       y = Math.random() * H;
//     }

//     const hp = ENEMY_HP_BY_WAVE(state.wave);
//     state.enemies.push({
//       id: idCounter++,
//       x,
//       y,
//       hp,
//       maxHp: hp,
//       speed:
//         ENEMY_SPEED_BASE +
//         state.wave * ENEMY_SPEED_WAVE_MULTIPLIER +
//         Math.random() * ENEMY_SPEED_RANDOM,
//       frame: Math.floor(Math.random() * FRAME_COUNT),
//       frameTimer: 0,
//       angle: Math.atan2(H / 2 - y, W / 2 - x),
//     });
//   };

//   const shoot = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const state = stateRef.current;

//     if (state.ammo <= 0) {
//       startReload();
//       return;
//     }

//     const W = canvas.width;
//     const H = canvas.height;
//     const cx = W / 2;
//     const cy = H / 2 + 40;
//     const dx = state.mouseX - cx;
//     const dy = state.mouseY - cy;
//     const len = Math.sqrt(dx * dx + dy * dy) || 1;

//     state.ammo--;
//     state.bullets.push({
//       id: idCounter++,
//       x: cx,
//       y: cy,
//       vx: (dx / len) * BULLET_SPEED,
//       vy: (dy / len) * BULLET_SPEED,
//     });

//     // Muzzle flash particles
//     createMuzzleFlashParticles(
//       state.particles,
//       cx,
//       cy,
//       MUZZLE_FLASH_COUNT,
//       MUZZLE_FLASH_LIFE
//     );

//     if (state.ammo === 0) {
//       startReload();
//     }
//   };

//   const explodeEnemy = (x: number, y: number) => {
//     const state = stateRef.current;
//     createExplosionParticles(
//       state.particles,
//       x,
//       y,
//       EXPLOSION_PARTICLE_COUNT,
//       EXPLOSION_PARTICLE_MIN_LIFE,
//       EXPLOSION_PARTICLE_MAX_LIFE
//     );
//   };

//   const updateGame = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const state = stateRef.current;
//     const W = canvas.width;
//     const H = canvas.height;
//     const cx = W / 2;
//     const cy = H / 2 + 40;

//     // Reload
//     if (state.reloading) {
//       state.reloadTimer--;
//       if (state.reloadTimer <= 0) {
//         state.reloading = false;
//         state.ammo = MAX_AMMO;
//       }
//     }

//     // Auto shoot
//     if (state.shooting && !state.reloading) {
//       state.shootTimer++;
//       if (state.shootTimer >= SHOOT_RATE) {
//         state.shootTimer = 0;
//         shoot();
//       }
//     }

//     // Wave system
//     if (state.waveTimer > 0) state.waveTimer--;
//     state.spawnTimer++;
//     const spawnRate = Math.max(
//       MIN_SPAWN_RATE,
//       BASE_SPAWN_RATE - state.wave * SPAWN_RATE_MULTIPLIER
//     );
//     if (state.spawnTimer >= spawnRate) {
//       state.spawnTimer = 0;
//       const count = ENEMIES_PER_WAVE + Math.floor(state.wave / 4);
//       for (let i = 0; i < count; i++) spawnEnemy();
//     }

//     // Update enemies
//     for (let i = state.enemies.length - 1; i >= 0; i--) {
//       const e = state.enemies[i];
//       e.angle = Math.atan2(cy - e.y, cx - e.x);
//       e.x += Math.cos(e.angle) * e.speed;
//       e.y += Math.sin(e.angle) * e.speed;

//       // Hit player
//       if (
//         Math.abs(e.x - cx) < CHAR_W / 2 &&
//         Math.abs(e.y - cy) < CHAR_H / 2
//       ) {
//         state.health--;
//         explodeEnemy(e.x, e.y);
//         state.enemies.splice(i, 1);
//       }
//     }

//     // Update bullets
//     for (let i = state.bullets.length - 1; i >= 0; i--) {
//       const b = state.bullets[i];
//       b.x += b.vx;
//       b.y += b.vy;

//       if (b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
//         state.bullets.splice(i, 1);
//         continue;
//       }

//       let hit = false;
//       for (let j = state.enemies.length - 1; j >= 0; j--) {
//         const e = state.enemies[j];
//         if (
//           Math.abs(b.x - e.x) < CHAR_W / 2 &&
//           Math.abs(b.y - (e.y + CHAR_H / 2)) < CHAR_H / 2
//         ) {
//           e.hp--;
//           if (e.hp <= 0) {
//             state.score += KILL_SCORE_MULTIPLIER * state.wave;
//             explodeEnemy(e.x, e.y + CHAR_H / 2);
//             state.enemies.splice(j, 1);

//             // Wave clear bonus
//             if (state.enemies.length === 0) {
//               state.wave++;
//               state.waveTimer = WAVE_CLEAR_SPAWN_DELAY;
//               state.spawnTimer = 0;
//               state.score += state.wave * WAVE_CLEAR_BONUS_MULTIPLIER;
//             }
//           }
//           state.bullets.splice(i, 1);
//           hit = true;
//           break;
//         }
//       }
//     }

//     // Update particles
//     updateParticles(state.particles, PARTICLE_GRAVITY);
//   };

//   const resetGame = (playerName: string) => {
//     const state = stateRef.current;
//     state.running = true;
//     state.score = 0;
//     state.wave = 1;
//     state.health = MAX_HEALTH;
//     state.ammo = MAX_AMMO;
//     state.reloading = false;
//     state.reloadTimer = 0;
//     state.waveTimer = WAVE_CLEAR_SPAWN_DELAY;
//     state.spawnTimer = 0;
//     state.animFrame = 0;
//     state.animTimer = 0;
//     state.shooting = false;
//     state.shootTimer = 0;
//     state.enemies = [];
//     state.bullets = [];
//     state.particles = [];

//     // Spawn initial enemies
//     spawnEnemy();
//   };

//   const stopGame = () => {
//     const state = stateRef.current;
//     state.running = false;
//   };

//   return {
//     stateRef,
//     updateGame,
//     resetGame,
//     stopGame,
//     startReload,
//     shoot,
//     explodeEnemy,
//     spawnEnemy,
//   };
// };
