'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useGame } from '@/app/context/GameContext';
import {
  GH,
  COLS,
  CW,
  OB_H,
  CHAR_H,
  CAR_Y,
  INIT_SPEED,
  SPEED_STEP,
  PHASE_DUR,
  INIT_SPAWN,
  MIN_SPAWN,
  SHIELD_MS,
  COIN_GAP,
  Obstacle,
  CoinItem,
  Bot,
  GameResult,
  MultiPlayer,
  AVATAR_RUN_GIFS,
} from './gameConstants';
import {
  drawRoad,
  drawObstacle,
  drawCoin,
  drawShieldTimer,
  drawLane,
} from './drawHelpers';
import { useSound } from './useSound';
import { getPusherClient } from '@/lib/pusherClient';
import Entrance from './Entrance';
import Lobby from './Lobby';
import Countdown from './Countdown';
import GameCanvas from './GameCanvas';
import Result from './Result';
// import { millisecondsToMinutes } from '@/lib/time';

type Screen = 'entrance' | 'lobby' | 'countdown' | 'game' | 'result';
type GameMode = 'solo' | 'multi';

function getOrCreateToken(): string {
  if (typeof window === 'undefined') return '';
  let t = localStorage.getItem('g3_guest_token');
  if (!t) {
    t = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('g3_guest_token', t);
  }
  return t;
}

interface Props {
  onExit: () => void;
}

export default function CarDashGame({ onExit }: Props) {
  const { currentAvatar, addXP, addCoins } = useGame();
  const {
    muted,
    toggleMute,
    playCoin,
    playShield,
    playHealth,
    playMove,
    playBlock,
    startBGM,
    stopBGM,
  } = useSound();

  const [screen, setScreen] = useState<Screen>('entrance');
  const [countNum, setCountNum] = useState(3);
  const [gift, setGift] = useState('кофе авна');
  const [penalty, setPenalty] = useState('дуу дуулна');
  const [hud, setHud] = useState({ score: 0, alive: 1, xp: 0, coins: 0 });
  const [powerBar, setPowerBar] = useState({ shield: '', life: '' });
  const [result, setResult] = useState<GameResult | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [isHost, setIsHost] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [gameMode, setGameMode] = useState<GameMode>('solo');
  const [guestToken, setGuestToken] = useState('');
  const [multiPlayers, setMultiPlayers] = useState<MultiPlayer[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef<HTMLCanvasElement>(null);
  const charImgRef = useRef<HTMLImageElement>(null);
  const animRef = useRef<number | null>(null);
  const giftRef = useRef(gift);
  const penaltyRef = useRef(penalty);
  const winnerNameRef = useRef('');

  // Ref to hold latest callbacks — avoids stale closures in Pusher handlers
  const actionsRef = useRef({
    goCountdown: () => {},
    endGame: (_won: boolean) => {},
    guestToken: '',
    gameMode: 'solo' as GameMode,
    multiPlayerCount: 0,
    roomCode: '',
  });

  const gs = useRef({
    score: 0,
    coins: 0,
    xp: 0,
    frame: 0,
    phaseTimer: 0,
    phase: 0,
    running: false,
    car: { col: 1 },
    obstacles: [] as Obstacle[],
    coinItems: [] as CoinItem[],
    bots: [] as Bot[],
    speed: INIT_SPEED,
    spawnRate: INIT_SPAWN,
    roadOff: 0,
    shieldEndTime: 0,
    lives: 0,
  });

  useEffect(() => {
    if (charImgRef.current)
      charImgRef.current.src =
        AVATAR_RUN_GIFS[currentAvatar.name] ?? '/monkey/monkeyRun.gif';
  }, [currentAvatar.name]);

  useEffect(() => {
    giftRef.current = gift;
  }, [gift]);
  useEffect(() => {
    penaltyRef.current = penalty;
  }, [penalty]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!gs.current.running) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (gs.current.car.col > 0) {
          gs.current.car.col--;
          playMove();
        }
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (gs.current.car.col < COLS - 1) {
          gs.current.car.col++;
          playMove();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playMove]);

  useEffect(
    () => () => {
      stopLoop();
    },
    [],
  );

  // ── Pusher subscription ───────────────────────────────────────

  useEffect(() => {
    if (gameMode !== 'multi' || !roomCode) return;
    if (!process.env.NEXT_PUBLIC_PUSHER_KEY) return;

    const pusher = getPusherClient();
    const channel = pusher.subscribe(`game3-${roomCode}`);

    channel.bind('player-joined', (d: { players: MultiPlayer[] }) => {
      setMultiPlayers(d.players);
    });
    channel.bind('game-started', () => {
      actionsRef.current.goCountdown();
    });
    channel.bind('player-ready', (d: { guestToken: string }) => {
      setMultiPlayers((prev) =>
        prev.map((p) =>
          p.guestToken === d.guestToken ? { ...p, isReady: true } : p,
        ),
      );
    });
    channel.bind('player-dead', (d: { alivePlayers: MultiPlayer[] }) => {
      setHud((prev) => ({ ...prev, alive: d.alivePlayers.length }));
    });
    channel.bind(
      'game-ended',
      (d: { winnerToken: string; winnerName: string }) => {
        const won = d.winnerToken === actionsRef.current.guestToken;
        winnerNameRef.current = d.winnerName ?? '';
        if (gs.current.running) {
          actionsRef.current.endGame(won);
        } else {
          // Player already saw a local loss screen. Reconcile it with the
          // authoritative winner from the server so the true winner is shown.
          const g = gs.current;
          setResult((prev) =>
            prev
              ? { ...prev, won, winnerName: d.winnerName }
              : {
                  won,
                  score: g.score,
                  coins: g.coins,
                  xpEarned: won ? g.xp + 50 : Math.floor(g.xp * 0.3) + 10,
                  gift: giftRef.current,
                  penalty: penaltyRef.current,
                  winnerName: d.winnerName,
                },
          );
          setScreen('result');
        }
      },
    );

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(`game3-${roomCode}`);
    };
  }, [roomCode, gameMode]);

  // Fetch initial player list when entering multi lobby
  useEffect(() => {
    if (gameMode !== 'multi' || !roomCode || screen !== 'lobby') return;
    fetch(`/api/game3/room/${roomCode}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.players) setMultiPlayers(d.players);
      })
      .catch(() => {});
  }, [roomCode, gameMode, screen]);

  // ── Helpers ───────────────────────────────────────────────────

  const stopLoop = () => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  };

  const safeSpawnCoin = () => {
    const { obstacles, coinItems } = gs.current;
    const free: number[] = [];
    for (let c = 0; c < COLS; c++) {
      const blocked = obstacles.some((o) => {
        for (let i = 0; i < o.w; i++)
          if (o.col + i === c) return o.y > -COIN_GAP && o.y < GH - 60;
        return false;
      });
      if (!blocked && !coinItems.some((ci) => ci.col === c)) free.push(c);
    }
    if (!free.length) return;
    const col = free[Math.floor(Math.random() * free.length)];
    const rnd = Math.random();
    gs.current.coinItems.push({
      col,
      y: -8,
      type: rnd < 0.12 ? 1 : rnd < 0.16 ? 2 : 0,
    });
  };

  const carHit = () =>
    gs.current.obstacles.some((o) => {
      for (let i = 0; i < o.w; i++)
        if (
          o.col + i === gs.current.car.col &&
          o.y + OB_H > CAR_Y + 4 &&
          o.y < CAR_Y + CHAR_H - 4
        )
          return true;
      return false;
    });

  const removeHitObstacle = () => {
    gs.current.obstacles = gs.current.obstacles.filter((o) => {
      for (let i = 0; i < o.w; i++)
        if (
          o.col + i === gs.current.car.col &&
          o.y + OB_H > CAR_Y + 4 &&
          o.y < CAR_Y + CHAR_H - 4
        )
          return false;
      return true;
    });
  };

  // ── Game end ──────────────────────────────────────────────────

  const endGame = useCallback(
    (won: boolean) => {
      const g = gs.current;
      if (!g.running) return; // already ended (e.g. triggered twice)
      g.running = false;
      stopLoop();
      stopBGM();
      const earned = won ? g.xp + 50 : Math.floor(g.xp * 0.3) + 10;
      const timeMs = Math.floor((g.frame * 1000) / 60);
      // const timeSpend = millisecondsToMinutes(timeMs);

      addXP(earned);
      addCoins(g.coins);

      fetch('/api/game3/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          xpEarned: earned,
          coinsEarned: g.coins,
          score: g.score,
          timeSpend: Math.floor(g.frame / 60),
          won,
          timeMs,
        }),
      })
        .then(() => fetch('/api/tasks/sync', { method: 'POST' }))
        .catch(() => {});

      setResult({
        won,
        score: g.score,
        coins: g.coins,
        xpEarned: earned,
        gift: giftRef.current,
        penalty: penaltyRef.current,
        winnerName: winnerNameRef.current,
      });
      setScreen('result');
    },
    [addXP, addCoins, stopBGM],
  );

  // ── Game loop ─────────────────────────────────────────────────

  const gameLoop = useCallback(() => {
    if (!gs.current.running) return;
    const g = gs.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    g.frame++;
    g.phaseTimer++;
    g.score++;
    g.roadOff += g.speed;
    if (g.phaseTimer >= PHASE_DUR) {
      g.phaseTimer = 0;
      g.phase++;
      g.speed = INIT_SPEED + g.phase * SPEED_STEP;
      g.spawnRate = Math.max(MIN_SPAWN, INIT_SPAWN - g.phase * 7);
    }
    g.xp = Math.floor(g.score / 80) + g.coins;

    if (g.frame % g.spawnRate === 0) {
      const col = Math.floor(Math.random() * COLS);
      const w = Math.random() < 0.3 ? 2 : 1;
      g.obstacles.push({ col, y: -OB_H, w: Math.min(w, COLS - col) });
    }
    if (g.frame % (g.spawnRate * 2) === 0) safeSpawnCoin();

    g.obstacles.forEach((o) => (o.y += g.speed));
    g.coinItems.forEach((c) => (c.y += g.speed));
    g.obstacles = g.obstacles.filter((o) => o.y < GH + 10);
    g.coinItems = g.coinItems.filter((c) => c.y < GH + 10);

    const ci = g.coinItems.findIndex(
      (c) => c.col === g.car.col && Math.abs(c.y - CAR_Y) < CHAR_H,
    );
    if (ci >= 0) {
      const coin = g.coinItems.splice(ci, 1)[0];
      if (coin.type === 1) {
        g.shieldEndTime = Date.now() + SHIELD_MS;
        playShield();
      } else if (coin.type === 2) {
        g.lives++;
        playHealth();
      } else {
        g.coins += 1;
        playCoin();
      }
    }

    if (carHit()) {
      if (Date.now() < g.shieldEndTime) {
        playBlock();
        removeHitObstacle();
      } else if (g.lives > 0) {
        g.lives--;
        removeHitObstacle();
      } else {
        // Multi: notify server before ending locally
        if (actionsRef.current.gameMode === 'multi') {
          const code = actionsRef.current.roomCode;
          const token = actionsRef.current.guestToken;
          const score = g.score;
          fetch(`/api/game3/room/${code}/dead`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ guestToken: token, score }),
          }).catch(() => {});
        }
        endGame(false);
        return;
      }
    }

    if (g.frame % 3 === 0)
      setHud((prev) => ({
        score: g.score,
        alive: actionsRef.current.gameMode === 'multi' ? prev.alive : 0,
        xp: g.xp,
        coins: g.coins,
      }));

    if (g.frame % 3 === 0) {
      const remain = g.shieldEndTime - Date.now();
      setPowerBar({
        shield: remain > 0 ? `SHIELD: ${Math.ceil(remain / 1000)}s` : '',
        life: g.lives > 0 ? '♥'.repeat(Math.min(g.lives, 5)) : '',
      });
    }

    drawRoad(ctx, g.roadOff);
    g.coinItems.forEach((c) => drawCoin(ctx, c.col * CW, c.y, c.type));
    g.obstacles.forEach((o) => drawObstacle(ctx, o.col * CW, o.y, o.w));
    drawShieldTimer(ctx, g.shieldEndTime);
    if (laneRef.current)
      drawLane(laneRef.current, g.score, g.bots, charImgRef.current);

    if (charImgRef.current) {
      const cx = g.car.col * CW + Math.floor((CW - 44) / 2);
      charImgRef.current.style.transform = `translate(${cx}px, ${CAR_Y}px)`;
      const shieldOn = Date.now() < g.shieldEndTime;
      charImgRef.current.style.outline = shieldOn
        ? `2px solid rgba(96,165,250,${(0.6 + Math.sin(Date.now() / 200) * 0.4).toFixed(2)})`
        : 'none';
    }

    animRef.current = requestAnimationFrame(gameLoop);
  }, [endGame, playCoin, playShield, playHealth, playBlock]);

  // ── Screen transitions ────────────────────────────────────────

  const handleSolo = (name: string) => {
    setPlayerName(name);
    setGameMode('solo');
    setGuestToken('');
    setScreen('lobby');
  };

  const handleCreateRoom = async (name: string): Promise<void> => {
    const token = getOrCreateToken();
    const res = await fetch('/api/game3/room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName: name, guestToken: token }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Алдаа гарлаа');
    setPlayerName(name);
    setGameMode('multi');
    setRoomCode(data.inviteCode);
    setIsHost(true);
    setGuestToken(token);
    setScreen('lobby');
  };

  const handleJoinRoom = async (name: string, code: string): Promise<void> => {
    const token = getOrCreateToken();
    const res = await fetch(`/api/game3/room/${code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName: name, guestToken: token }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Өрөө олдсонгүй');
    setPlayerName(name);
    setGameMode('multi');
    setRoomCode(data.inviteCode);
    setIsHost(false);
    setGuestToken(token);
    setScreen('lobby');
  };

  const goCountdown = useCallback(() => {
    setScreen('countdown');
    let n = 3;
    setCountNum(n);
    const iv = setInterval(() => {
      n--;
      if (n > 0) setCountNum(n);
      else {
        clearInterval(iv);
        startGame();
      }
    }, 800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGame = () => {
    const g = gs.current;
    Object.assign(g, {
      score: 0,
      coins: 0,
      xp: 0,
      frame: 0,
      phaseTimer: 0,
      phase: 0,
      roadOff: 0,
      shieldEndTime: 0,
      lives: 0,
      car: { col: 1 },
      obstacles: [],
      coinItems: [],
      bots: [],
      speed: INIT_SPEED,
      spawnRate: INIT_SPAWN,
      running: true,
    });
    if (charImgRef.current)
      charImgRef.current.src =
        AVATAR_RUN_GIFS[currentAvatar.name] ?? '/monkey/monkeyRun.gif';
    setHud({
      score: 0,
      alive: actionsRef.current.multiPlayerCount,
      xp: 0,
      coins: 0,
    });
    setPowerBar({ shield: '', life: '' });
    setScreen('game');
    startBGM();
    animRef.current = requestAnimationFrame(gameLoop);
  };

  const handleLobbyStart = async () => {
    if (gameMode === 'solo') {
      goCountdown();
      return;
    }
    // Multi: tell server to start — Pusher broadcasts game-started to all
    await fetch(`/api/game3/room/${roomCode}/start`, { method: 'POST' }).catch(
      () => {},
    );
  };

  const handleReady = async () => {
    if (!roomCode || !guestToken) return;
    await fetch(`/api/game3/room/${roomCode}/ready`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestToken }),
    }).catch(() => {});
  };

  const handleExit = () => {
    gs.current.running = false;
    stopLoop();
    stopBGM();
    onExit();
  };

  // Keep actionsRef fresh (runs synchronously during render)
  actionsRef.current.goCountdown = goCountdown;
  actionsRef.current.endGame = endGame;
  actionsRef.current.guestToken = guestToken;
  actionsRef.current.gameMode = gameMode;
  actionsRef.current.multiPlayerCount = multiPlayers.length;
  actionsRef.current.roomCode = roomCode;

  // ── Render ────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#060610] flex flex-col items-center justify-center p-4">
      {screen !== 'entrance' && (
        <div className="w-full max-w-[300px] mb-2">
          <button
            onClick={handleExit}
            className="px-4 py-2 rounded-lg text-sm text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            ← БУЦАХ
          </button>
        </div>
      )}

      {screen === 'entrance' && (
        <Entrance
          onSolo={handleSolo}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
      )}

      {screen !== 'entrance' && (
        <div
          className="w-[300px] rounded-xl overflow-hidden"
          style={{
            border: '1px solid rgba(255,255,255,0.08)',
            background: '#0d0d1a',
          }}
        >
          {screen === 'lobby' && (
            <Lobby
              gift={gift}
              penalty={penalty}
              onGiftChange={setGift}
              onPenaltyChange={setPenalty}
              onStart={handleLobbyStart}
              onReady={handleReady}
              roomCode={roomCode}
              isHost={isHost}
              multiPlayers={multiPlayers}
              guestToken={guestToken}
              playerName={playerName}
              gameMode={gameMode}
            />
          )}
          {screen === 'countdown' && <Countdown count={countNum} />}
          {screen === 'result' && result && (
            <Result
              result={result}
              gameMode={gameMode}
            />
          )}

          <div style={{ display: screen === 'game' ? 'block' : 'none' }}>
            <GameCanvas
              canvasRef={canvasRef}
              laneRef={laneRef}
              charImgRef={charImgRef}
              hud={hud}
              powerBar={powerBar}
              muted={muted}
              onToggleMute={toggleMute}
              gameMode={gameMode}
              onMoveLeft={() => {
                if (gs.current.car.col > 0) {
                  gs.current.car.col--;
                  playMove();
                }
              }}
              onMoveRight={() => {
                if (gs.current.car.col < COLS - 1) {
                  gs.current.car.col++;
                  playMove();
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
