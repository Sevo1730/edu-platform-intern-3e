'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { useGame } from '@/app/context/GameContext';
import TypeRacer from '../_components/TypeRacer';
import MultiLobby from '../_components/MultiLobby';
import WaitingRoom from '../_components/WaitingRoom';
import MultiRace from '../_components/MultiRace';

type Screen =
  | { type: 'mode-select' }
  | { type: 'solo' }
  | { type: 'multi-lobby' }
  | { type: 'waiting-room'; code: string }
  | { type: 'multi-race'; code: string; wordSource: string; duration: number; players: { guestToken: string; name: string | null }[] };


function TypeRacerPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const { dailyTasks, isLoaded, syncTasks } = useGame();
  const [screen, setScreen] = useState<Screen>({ type: 'mode-select' });
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('tr_player_name');
    if (saved) {
      setPlayerName(saved);
    } else if (user?.username) {
      setPlayerName(user.username);
    }

    const joinCode = searchParams.get('join');
    if (joinCode) {
      setScreen({ type: 'waiting-room', code: joinCode.toUpperCase() });
    }
  }, [user]);

  function saveName(name: string) {
    setPlayerName(name);
    localStorage.setItem('tr_player_name', name);
  }


  if (screen.type === 'solo') {
    return <TypeRacer playerName={playerName || 'Тоглогч'} onExit={() => setScreen({ type: 'mode-select' })} onGameComplete={() => syncTasks()} />;
  }

  if (screen.type === 'multi-lobby') {
    return (
      <MultiLobby
        playerName={playerName || 'Тоглогч'}
        onCreated={(code) => setScreen({ type: 'waiting-room', code })}
        onJoined={(code) => setScreen({ type: 'waiting-room', code })}
        onBack={() => setScreen({ type: 'mode-select' })}
      />
    );
  }

  if (screen.type === 'waiting-room') {
    return (
      <WaitingRoom
        inviteCode={screen.code}
        onGameStart={(wordSource) => {
          fetch(`/api/typeracer/room/${screen.code}`)
            .then((r) => r.json())
            .then((d) => {
              const [src, dur] = wordSource.split('|');
              setScreen({
                type: 'multi-race',
                code: screen.code,
                wordSource: src,
                duration: parseInt(dur ?? '120', 10),
                players: d.players ?? [],
              });
            });
        }}
        onBack={() => setScreen({ type: 'multi-lobby' })}
      />
    );
  }

  if (screen.type === 'multi-race') {
    return (
      <MultiRace
        inviteCode={screen.code}
        wordSource={screen.wordSource}
        duration={screen.duration}
        playerName={playerName || 'Тоглогч'}
        initialPlayers={screen.players}
        onExit={() => setScreen({ type: 'mode-select' })}
      />
    );
  }

  // Daily task шалгах
  const activeTasks = dailyTasks.filter((t) => t.gameId === 'typeracer' && !t.completed);
  if (isLoaded && activeTasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)' }}>
        <div className="max-w-[360px] w-full flex flex-col items-center gap-5 text-center">
          <button onClick={() => router.push('/games')}
            className="self-start flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all">
            ← Буцах
          </button>
          <div className="text-6xl">🔒</div>
          <div>
            <h2 className="text-xl font-black text-white tracking-wider">TypeRacer</h2>
            <p className="text-slate-500 text-sm mt-1">Өнөөдрийн даалгавар байхгүй байна</p>
          </div>
          <div className="w-full rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <p className="text-slate-400 text-sm leading-relaxed">
              TypeRacer-ийг тоглохын тулд <span className="text-orange-400 font-bold">Daily Task</span> шаардлагатай.
            </p>
            <p className="text-slate-600 text-xs mt-2">Маргааш шинэ даалгавар ирэх болно.</p>
          </div>
          <button onClick={() => router.push('/games')}
            className="w-full py-3.5 rounded-xl font-black text-white tracking-wider transition-all hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', boxShadow: '0 4px 20px rgba(249,115,22,0.35)' }}>
            Тоглоомруу буцах
          </button>
        </div>
      </div>
    );
  }

  // mode-select screen
  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)' }}>
      <div className="max-w-[380px] w-full flex flex-col items-center gap-5">

        <button onClick={() => router.push('/games')}
          className="self-start flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all">
          ← Буцах
        </button>

        <div className="text-center">
          <h1 className="text-4xl font-black tracking-[0.2em]" style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316, #fb923c)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 20px rgba(251,146,60,0.4))',
          }}>TYPERACER</h1>
          <p className="text-slate-500 text-sm tracking-widest mt-1 uppercase">горим сонгох</p>
        </div>

        {/* Name input */}
        <input
          value={playerName}
          onChange={(e) => saveName(e.target.value)}
          placeholder="Нэрээ оруулна уу..."
          maxLength={15}
          className="w-full px-4 py-2.5 rounded-lg text-white text-sm font-medium outline-none transition-all"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}
          onFocus={(e) => { e.target.style.borderColor = 'rgba(251,146,60,0.6)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; }}
        />

        {/* Solo */}
        <button onClick={() => setScreen({ type: 'solo' })}
          className="w-full py-5 rounded-2xl flex flex-col items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(234,88,12,0.1))',
            border: '1px solid rgba(251,146,60,0.3)',
            boxShadow: '0 4px 24px rgba(249,115,22,0.15)',
          }}>
          <span className="text-3xl">🧍</span>
          <span className="text-white font-black text-lg tracking-wider">ДАНГААР</span>
          <span className="text-slate-500 text-xs">Өөрийн хурдаа сорих</span>
        </button>

        {/* Multiplayer */}
        <button onClick={() => setScreen({ type: 'multi-lobby' })}
          className="w-full py-5 rounded-2xl flex flex-col items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(29,78,216,0.1))',
            border: '1px solid rgba(96,165,250,0.3)',
            boxShadow: '0 4px 24px rgba(59,130,246,0.15)',
          }}>
          <span className="text-3xl">👥</span>
          <span className="text-white font-black text-lg tracking-wider">ОЛОН ТОГЛОГЧ</span>
          <span className="text-slate-500 text-xs">Нөхдийнхөө эсрэг өрсөлдөх</span>
          <span className="text-blue-400 text-xs font-bold">хамгийн багадаа 2 · дээд тал 5 хүн</span>
        </button>
      </div>
    </div>
  );
}

export default function TypeRacerPage() {
  return (
    <Suspense>
      <TypeRacerPageInner />
    </Suspense>
  );
}
