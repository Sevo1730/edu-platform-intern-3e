export const GW = 300, GH = 400, COLS = 4, CW = GW / COLS;
export const OB_H = 5, CHAR_W = 44, CHAR_H = 44;
export const INIT_SPEED = 2.8, SPEED_STEP = 0.5, PHASE_DUR = 240;
export const INIT_SPAWN = 60, MIN_SPAWN = 25;
export const SHIELD_MS = 5000, COIN_GAP = 80;
export const CAR_Y = GH - CHAR_H - 20;

export const BOT_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c'];

export const BOT_NAMES = ['Б.Болд', 'Э.Сарнай', 'Д.Төгс', 'М.Бат', 'Г.Эрдэнэ', 'Т.Мөнх'];

export const AVATAR_RUN_GIFS: Record<string, string> = {
  'Monkey':     '/monkey/monkeyRun.gif',
  'Caveman':    '/caveman/cavemanRun.gif',
  'Knight':     '/knight/knightRun.gif',
  'Office Man': '/worker/officeRun.gif',
  'Cyberman':   '/cyberman/cyberRun.gif',
};

export const MOCK_PLAYERS = [
  { name: 'Б.Болд',    color: '#e74c3c' },
  { name: 'Э.Сарнай',  color: '#3498db' },
  { name: 'Д.Төгс',    color: '#2ecc71' },
  { name: 'М.Бат',     color: '#9b59b6' },
  { name: 'Г.Эрдэнэ',  color: '#f39c12' },
  { name: 'Т.Мөнх',    color: '#1abc9c' },
];

export interface Obstacle { col: number; y: number; w: number; }
export interface CoinItem  { col: number; y: number; type: 0 | 1 | 2; }
export interface Bot       { col: number; alive: boolean; color: string; score: number; errRate: number; }

export interface MultiPlayer { guestToken: string; name: string; isReady?: boolean; }

export interface GameResult {
  won: boolean;
  score: number;
  coins: number;
  xpEarned: number;
  gift: string;
  penalty: string;
  winnerName?: string;
}
