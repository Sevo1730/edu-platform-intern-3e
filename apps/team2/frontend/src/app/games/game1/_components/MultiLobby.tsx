'use client';
import { useState } from 'react';

interface Props {
  playerName: string;
  onCreated: (code: string) => void;
  onJoined: (code: string) => void;
  onBack: () => void;
}

function getOrCreateToken(): string {
  let token = localStorage.getItem('tr_guest_token');
  if (!token) {
    token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('tr_guest_token', token);
  }
  return token;
}

const SOURCE_GROUPS = [
  {
    lang: '🇲🇳 Монгол',
    items: [
      { key: 'mn_proverb', label: 'Зүйр үг' },
      { key: 'mn_literature', label: 'Зохиол' },
    ],
  },
  {
    lang: '🇬🇧 Англи',
    items: [
      { key: 'en_classic', label: 'Classic' },
      { key: 'programming', label: '💻 Code' },
    ],
  },
];

const TIME_OPTS = [
  { label: '1 мин', value: 60 },
  { label: '2 мин', value: 120 },
  { label: '3 мин', value: 180 },
  { label: '5 мин', value: 300 },
];

export default function MultiLobby({ playerName, onCreated, onJoined, onBack }: Props) {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [joinCode, setJoinCode] = useState('');
  const [wordSource, setWordSource] = useState('mn_proverb');
  const [duration, setDuration] = useState(120);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    setLoading(true);
    setError('');
    try {
      const token = getOrCreateToken();
      // duration-ийг wordSource-д encode хийж хадгалах: "mn_proverb|120"
      const encodedSource = `${wordSource}|${duration}`;
      const res = await fetch('/api/typeracer/room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, guestToken: token, wordSource: encodedSource }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onCreated(data.inviteCode);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!joinCode.trim()) return;
    setLoading(true);
    setError('');
    try {
      const token = getOrCreateToken();
      const res = await fetch(`/api/typeracer/room/${joinCode.trim().toUpperCase()}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, guestToken: token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onJoined(data.inviteCode);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)' }}>
      <div className="max-w-[400px] w-full flex flex-col gap-4">

        <button onClick={onBack} className="self-start flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all">
          ← Буцах
        </button>

        <div className="text-center">
          <h1 className="text-2xl font-black tracking-widest" style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>🏁 ОЛОН ТОГЛОГЧ</h1>
          <p className="text-slate-500 text-xs mt-1">Хамт тоглогч: <span className="text-orange-400 font-bold">{playerName}</span></p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          {(['create', 'join'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className="flex-1 py-3 text-sm font-bold transition-all"
              style={{
                background: tab === t ? 'rgba(249,115,22,0.2)' : 'rgba(255,255,255,0.03)',
                color: tab === t ? '#fb923c' : '#64748b',
                borderRight: t === 'create' ? '1px solid rgba(255,255,255,0.08)' : 'none',
              }}>
              {t === 'create' ? '➕ Өрөө үүсгэх' : '🔗 Нэгдэх'}
            </button>
          ))}
        </div>

        <div className="rounded-xl p-4 flex flex-col gap-3"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>

          {tab === 'create' ? (
            <>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest">📚 Текст сонгох</p>
              <div className="flex flex-col gap-2">
                {SOURCE_GROUPS.map((group) => (
                  <div key={group.lang}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#475569' }}>
                      {group.lang}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {group.items.map((s) => {
                        const active = wordSource === s.key;
                        return (
                          <button key={s.key} onClick={() => setWordSource(s.key)}
                            className="py-2.5 rounded-lg text-sm font-semibold transition-all"
                            style={{
                              background: active ? 'rgba(249,115,22,0.18)' : 'rgba(255,255,255,0.04)',
                              border: active ? '1px solid rgba(251,146,60,0.55)' : '1px solid rgba(255,255,255,0.07)',
                              color: active ? '#fb923c' : '#cbd5e1',
                              boxShadow: active ? '0 0 12px rgba(249,115,22,0.15)' : 'none',
                            }}>
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Duration selector */}
              <div>
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2">⏱ Хугацаа</p>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_OPTS.map((opt) => {
                    const active = duration === opt.value;
                    return (
                      <button key={opt.value} onClick={() => setDuration(opt.value)}
                        className="py-2 rounded-lg text-sm font-semibold transition-all"
                        style={{
                          background: active ? 'rgba(96,165,250,0.18)' : 'rgba(255,255,255,0.04)',
                          border: active ? '1px solid rgba(96,165,250,0.55)' : '1px solid rgba(255,255,255,0.07)',
                          color: active ? '#60a5fa' : '#cbd5e1',
                        }}>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button onClick={handleCreate} disabled={loading}
                className="w-full py-3 rounded-xl font-black text-white tracking-wider transition-all hover:scale-[1.02] disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', boxShadow: '0 4px 20px rgba(249,115,22,0.35)' }}>
                {loading ? '⏳...' : '➕ Өрөө үүсгэх'}
              </button>
            </>
          ) : (
            <>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest">🔑 Өрөөний код</p>
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="XXXXXX"
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl text-white text-xl font-black text-center tracking-[0.4em] outline-none"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
              />
              <button onClick={handleJoin} disabled={loading || !joinCode.trim()}
                className="w-full py-3 rounded-xl font-black text-white tracking-wider transition-all hover:scale-[1.02] disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', boxShadow: '0 4px 20px rgba(59,130,246,0.35)' }}>
                {loading ? '⏳...' : '🔗 Нэгдэх'}
              </button>
            </>
          )}

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        </div>
      </div>
    </div>
  );
}
