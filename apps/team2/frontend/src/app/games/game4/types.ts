// ─── Relaxing Game Types ───────────────────────────────────────────────────────

export type SoundId = 'rain' | 'thunder' | 'wind' | 'fireplace' | 'forest';

export type BackgroundId =
  | 'rain' | 'wind' | 'fireplace'
  | 'forest' | 'nightsky' | 'ocean' | 'snow';

export interface SoundConfig {
  id: SoundId;
  label: string;
  emoji: string;
  description: string;
  color: string;
}

export interface SoundState {
  active: boolean;
  volume: number;
}

export interface BgConfig {
  id: BackgroundId;
  label: string;
  description: string;
  thumbBg: string;
  thumbAccent: string;
}

export interface Preset {
  id: string;
  name: string;
  bgId: BackgroundId;
  sounds: Record<SoundId, SoundState>;
  createdAt: number;
}

export interface AppState {
  mixerOpen: boolean;
  bgPanelOpen: boolean;
  activeBg: BackgroundId;
  sounds: Record<SoundId, SoundState>;
  presets: Preset[];
}

export type AppAction =
  | { type: 'TOGGLE_MIXER' }
  | { type: 'TOGGLE_BG_PANEL' }
  | { type: 'CLOSE_ALL' }
  | { type: 'TOGGLE_SOUND'; id: SoundId }
  | { type: 'SET_VOLUME'; id: SoundId; volume: number }
  | { type: 'STOP_ALL' }
  | { type: 'SET_BG'; id: BackgroundId }
  | { type: 'SAVE_PRESET'; name: string }
  | { type: 'LOAD_PRESET'; preset: Preset }
  | { type: 'DELETE_PRESET'; id: string };

// ─── Jigsaw Puzzle Game Types ──────────────────────────────────────────────────

export type Difficulty = '3x3' | '4x4' | '5x5' | '6x6' | '8x8';
export type GamePhase = 'idle' | 'playing' | 'complete';
export type PieceLocation = 'tray' | 'board';

export interface PuzzlePiece {
  id: number;
  /** Grid column this piece belongs to (correct answer) */
  correctCol: number;
  /** Grid row this piece belongs to (correct answer) */
  correctRow: number;
  /** Current pixel X relative to its container */
  x: number;
  /** Current pixel Y relative to its container */
  y: number;
  /** Whether this piece is snapped and locked in place */
  locked: boolean;
  /** Z-index for drag layering */
  zIndex: number;
  /** Where the piece currently lives */
  location: PieceLocation;
}

export interface PuzzleConfig {
  cols: number;
  rows: number;
  pieceWidth: number;
  pieceHeight: number;
  boardWidth: number;
  boardHeight: number;
}

export interface DragState {
  pieceId: number;
  /** Piece's x when drag started */
  originX: number;
  /** Piece's y when drag started */
  originY: number;
  /** Pointer clientX when drag started */
  pointerStartX: number;
  /** Pointer clientY when drag started */
  pointerStartY: number;
  /** Which container the piece came from */
  fromLocation: PieceLocation;
}

export interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  pieces: PuzzlePiece[];
  config: PuzzleConfig | null;
  elapsed: number;
  imageUrl: string;
}

export interface DropdownGame {
  id: string;
  label: string;
  sub: string;
  icon: string;
  badge?: { text: string; type: 'new' | 'hot' };
  active?: boolean;
}