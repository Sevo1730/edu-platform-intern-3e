import type {
  SoundConfig,
  SoundId,
  SoundState,
  BgConfig,
  Preset,
} from './types';

export const SOUND_CONFIGS: SoundConfig[] = [
  {
    id: 'rain',
    emoji: '🌧',
    label: 'Rain',
    description: 'Gentle rainfall',
    color: '#4a9eff',
  },
  {
    id: 'thunder',
    emoji: '⛈',
    label: 'Thunder',
    description: 'Rolling storm',
    color: '#a0a8ff',
  },
  {
    id: 'wind',
    emoji: '🌬',
    label: 'Wind',
    description: 'Soft breeze',
    color: '#8c9cd2',
  },
  {
    id: 'fireplace',
    emoji: '🔥',
    label: 'Fireplace',
    description: 'Warm crackle',
    color: '#e8682a',
  },
  {
    id: 'forest',
    emoji: '🌲',
    label: 'Forest',
    description: 'Birds & leaves',
    color: '#40c060',
  },
];

export const DEFAULT_SOUNDS: Record<SoundId, SoundState> = {
  rain: { active: false, volume: 0.6 },
  thunder: { active: false, volume: 0.5 },
  wind: { active: false, volume: 0.55 },
  fireplace: { active: false, volume: 0.65 },
  forest: { active: false, volume: 0.6 },
};

export const BG_CONFIGS: BgConfig[] = [
  {
    id: 'rain',
    label: 'Rain',
    description: 'Gentle rainfall',
    thumbBg: 'linear-gradient(160deg,#0a1a30,#0d2040,#081828)',
    thumbAccent:
      'linear-gradient(to top,rgba(74,158,255,0.45),transparent 65%)',
  },
  {
    id: 'wind',
    label: 'Wind',
    description: 'Drifting fog',
    thumbBg: 'linear-gradient(160deg,#0e1018,#141828,#0a0e18)',
    thumbAccent:
      'radial-gradient(ellipse 80% 60% at 50% 50%,rgba(130,150,200,0.22),transparent 70%)',
  },
  {
    id: 'fireplace',
    label: 'Fireplace',
    description: 'Warm embers',
    thumbBg: 'linear-gradient(160deg,#0a0606,#1a0808,#080404)',
    thumbAccent:
      'radial-gradient(ellipse 70% 55% at 50% 100%,rgba(255,80,10,0.52),transparent 70%)',
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Canopy silence',
    thumbBg: 'linear-gradient(160deg,#040c06,#081408,#040a04)',
    thumbAccent:
      'radial-gradient(ellipse 60% 50% at 40% 80%,rgba(60,190,80,0.3),transparent 65%)',
  },
  {
    id: 'nightsky',
    label: 'Night Sky',
    description: 'Starfield',
    thumbBg: 'linear-gradient(160deg,#02040c,#040818,#020408)',
    thumbAccent:
      'radial-gradient(ellipse 55% 40% at 70% 22%,rgba(128,96,255,0.3),transparent 55%)',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    description: 'Deep waves',
    thumbBg: 'linear-gradient(160deg,#02080e,#041420,#020c18)',
    thumbAccent:
      'radial-gradient(ellipse 70% 55% at 50% 100%,rgba(20,120,180,0.46),transparent 70%)',
  },
  {
    id: 'snow',
    label: 'Snow',
    description: 'Silent winter',
    thumbBg: 'linear-gradient(160deg,#0c0e14,#141820,#0a0c12)',
    thumbAccent:
      'linear-gradient(to top,rgba(160,190,240,0.2),transparent 65%)',
  },
];

export const BUILTIN_PRESETS: Preset[] = [
  {
    id: 'rainy-night',
    name: 'Rainy Night',
    bgId: 'rain',
    createdAt: 0,
    sounds: {
      rain: { active: true, volume: 0.72 },
      thunder: { active: true, volume: 0.42 },
      wind: { active: false, volume: 0.3 },
      fireplace: { active: false, volume: 0.5 },
      forest: { active: false, volume: 0.4 },
    },
  },
  {
    id: 'forest-calm',
    name: 'Forest Calm',
    bgId: 'forest',
    createdAt: 0,
    sounds: {
      rain: { active: false, volume: 0.3 },
      thunder: { active: false, volume: 0.2 },
      wind: { active: true, volume: 0.38 },
      fireplace: { active: false, volume: 0.4 },
      forest: { active: true, volume: 0.78 },
    },
  },
  {
    id: 'cozy-fire',
    name: 'Cozy Fire',
    bgId: 'fireplace',
    createdAt: 0,
    sounds: {
      rain: { active: true, volume: 0.35 },
      thunder: { active: false, volume: 0.2 },
      wind: { active: false, volume: 0.25 },
      fireplace: { active: true, volume: 0.82 },
      forest: { active: false, volume: 0.3 },
    },
  },
];
