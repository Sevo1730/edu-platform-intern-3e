export type GameScreen = 'name' | 'playing' | 'gameover';

export interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  frame: number;
  frameTimer: number;
  angle: number;
}

export interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface DamageNumber {
  x: number;
  y: number;
  life: number;
  value: number;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  wave: number;
}

export interface HudState {
  score: number;
  wave: number;
  health: number;
  ammo: number;
  reloading: boolean;
}

export interface GameEngineCallbacks {
  setHud: (h: HudState) => void;
  setScreen: (s: GameScreen) => void;
  setFinalScore: (n: number) => void;
  setFinalWave: (n: number) => void;
}

export interface GameEngineApi {
  startGame?: (name: string) => void;
  playerName: string;
}
