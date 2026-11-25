import Pusher from 'pusher';

export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
});

export const CHANNEL = (code: string) => `typeracer-${code}`;

export const EVENTS = {
  PLAYER_JOINED:    'player-joined',
  PLAYER_LEFT:      'player-left',
  PLAYER_READY:     'player-ready',
  GAME_STARTED:     'game-started',
  PLAYER_PROGRESS:  'player-progress',
  PLAYER_FINISHED:  'player-finished',
  GAME_ENDED:       'game-ended',
  RETRY_READY:      'retry-ready',
  GAME_RESTARTED:   'game-restarted',
} as const;

// Game 3 — Running Man
export const G3_CHANNEL = (code: string) => `game3-${code}`;

export const G3_EVENTS = {
  PLAYER_JOINED: 'player-joined',
  PLAYER_READY:  'player-ready',
  GAME_STARTED:  'game-started',
  PLAYER_DEAD:   'player-dead',
  GAME_ENDED:    'game-ended',
} as const;
