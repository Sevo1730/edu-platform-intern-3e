'use client';
import { useState, useEffect } from 'react';
import { getPusherClient } from '@/lib/pusherClient';

interface Player {
  guestToken: string;
  name: string | null;
  isReady: boolean;
}

interface Props {
  inviteCode: string;
  onGameStart: (wordSource: string) => void;
  onBack: () => void;
}

function getToken(): string {
  return localStorage.getItem('tr_guest_token') ?? '';
}

export default function WaitingRoom({ inviteCode, onGameStart, onBack }: Props) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [myReady, setMyReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Одоогийн өрөөний мэдээлэл авах
  useEffect(() => {
    fetch(`/api/typeracer/room/${inviteCode}`)
      .then((r) => r.json())
      .then((d) => setPlayers(d.players ?? []));
  }, [inviteCode]);

  // Pusher subscription
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_PUSHER_KEY) return;
    let cleanup: (() => void) | undefined;
    try {
      const pusher = getPusherClient();
      const channel = pusher.subscribe(`typeracer-${inviteCode}`);
      channel.bind('player-joined', (data: { players: Player[] }) => setPlayers(data.players));
      channel.bind('player-ready', (data: { players: Player[] }) => setPlayers(data.players));
      channel.bind('game-started', (data: { wordSource: string }) => onGameStart(data.wordSource ?? 'mn_proverb'));
      cleanup = () => { channel.unbind_all(); pusher.unsubscribe(`typeracer-${inviteCode}`); };
    } catch (e) {
      console.error('Pusher холболт амжилтгүй:', e);
    }
    return cleanup;
  }, [inviteCode, onGameStart]);

  async function toggleReady() {
    setLoading(true);
    const token = getToken();
    const next = !myReady;
    await fetch(`/api/typeracer/room/${inviteCode}/ready`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestToken: token, isReady: next }),
    });
    setMyReady(next);
    setLoading(false);
  }

  function getInviteLink() {
    return `${window.location.origin}/games/game1/typeracer?join=${inviteCode}`;
  }

  function copyCode() {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function shareInvite() {
    const link = getInviteLink();
    if (navigator.share) {
      await navigator.share({
        title: 'TypeRacer — Нэгд!',
        text: `TypeRacer тоглоомд нэгд! Код: ${inviteCode}`,
        url: link,
      });
    } else {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const readyCount = players.filter((p) => p.isReady).length;
  const myToken = typeof window !== 'undefined' ? getToken() : '';

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)' }}>
      <div className="max-w-[400px] w-full flex flex-col gap-4">

        <button onClick={onBack} className="self-start flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all">
          ← Буцах
        </button>

        {/* Room code */}
        <div className="rounded-xl p-4 text-center"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-2">Өрөөний код</p>
          <span className="text-3xl font-black tracking-[0.3em]" style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>{inviteCode}</span>
          <div className="flex items-center justify-center gap-2 mt-3">
            <button onClick={copyCode}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                background: copied ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.06)',
                border: copied ? '1px solid rgba(74,222,128,0.4)' : '1px solid rgba(255,255,255,0.1)',
                color: copied ? '#4ade80' : '#94a3b8',
              }}>
              {copied ? '✓ Хуулагдлаа' : '📋 Код хуулах'}
            </button>
            <button onClick={shareInvite}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                background: 'rgba(96,165,250,0.12)',
                border: '1px solid rgba(96,165,250,0.3)',
                color: '#60a5fa',
              }}>
              🔗 Холбоос илгээх
            </button>
          </div>
          <p className="text-slate-600 text-xs mt-2">Найздаа код эсвэл холбоосыг илгээ</p>
        </div>

        {/* Players list */}
        <div className="rounded-xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="px-4 py-2.5 flex items-center justify-between"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-widest">
              👥 Тоглогчид
            </span>
            <span className="text-slate-500 text-xs">{players.length} / 5</span>
          </div>
          <div className="flex flex-col">
            {players.length === 0 && (
              <p className="text-slate-600 text-sm text-center py-6">Хүлээж байна...</p>
            )}
            {players.map((p, i) => {
              const isMe = p.guestToken === myToken;
              return (
                <div key={p.guestToken}
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: i < players.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{['🐒','🏰','🤖','👔','🦕'][i] ?? '👤'}</span>
                    <div>
                      <span className="text-sm font-semibold text-slate-200">
                        {p.name ?? 'Тоглогч'}
                        {isMe && <span className="text-orange-400 text-xs ml-1">(Би)</span>}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-md"
                    style={{
                      background: p.isReady ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.05)',
                      color: p.isReady ? '#4ade80' : '#475569',
                      border: p.isReady ? '1px solid rgba(74,222,128,0.3)' : '1px solid rgba(255,255,255,0.07)',
                    }}>
                    {p.isReady ? '✓ Бэлэн' : '...'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ready status */}
        <div className="text-center text-slate-500 text-sm">
          {readyCount} / {players.length} тоглогч бэлэн
          {players.length >= 2 && readyCount === players.length && (
            <span className="text-green-400 ml-2">— тоглоом эхэлж байна...</span>
          )}
          {players.length < 2 && (
            <span className="text-slate-600 ml-2">— хамгийн багадаа 2 тоглогч хэрэгтэй</span>
          )}
        </div>

        {/* Ready button */}
        <button onClick={toggleReady} disabled={loading}
          className="w-full py-4 rounded-xl font-black text-white tracking-wider text-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          style={{
            background: myReady
              ? 'linear-gradient(135deg, #16a34a, #15803d)'
              : 'linear-gradient(135deg, #f97316, #ea580c)',
            boxShadow: myReady
              ? '0 4px 20px rgba(22,163,74,0.4)'
              : '0 4px 20px rgba(249,115,22,0.35)',
          }}>
          {loading ? '⏳...' : myReady ? '✓ Бэлэн байна' : '▶ Бэлэн'}
        </button>
      </div>
    </div>
  );
}
