'use client';
import { useState, useEffect, useRef } from 'react';
import { getPusherClient } from '@/lib/pusherClient';
import { useGame } from '@/app/context/GameContext';
import { millisecondsToMinutes } from '@/lib/time';

interface PlayerState {
  guestToken: string;
  name: string | null;
  wordIndex: number;
  wpm: number;
  finished: boolean;
  rank: number | null;
  accuracy: number | null;
}

interface WordStat {
  word: string;
  ms: number;
  wpm: number;
}

interface WordData { sentences: string[]; words: string[]; }

interface RaceResult {
  guestToken: string;
  name: string | null;
  wpm: number | null;
  accuracy: number | null;
  rank: number | null;
}

const cache: Record<string, WordData> = {};
async function loadWords(src: string): Promise<WordData> {
  if (cache[src]) return cache[src];
  const fileMap: Record<string, string> = {
    mn_proverb: '/words/mn-proverbs.json',
    mn_literature: '/words/mn-literature.json',
    en_classic: '/words/en-classic.json',
    programming: '/words/programming.json',
  };
  const r = await fetch(fileMap[src] ?? fileMap['mn_proverb']);
  const d = await r.json();
  cache[src] = d;
  return d;
}

function getToken(): string { return localStorage.getItem('tr_guest_token') ?? ''; }

interface Props {
  inviteCode: string;
  wordSource: string;
  duration?: number;
  playerName: string;
  initialPlayers: { guestToken: string; name: string | null }[];
  onExit: () => void;
}

const EMOJI = ['🐒', '🏰', '🤖', '👔', '🦕'];

const MN_KEYBOARD: [string, string][][] = [
  [['Q','Ф'],['W','Ц'],['E','У'],['R','Ж'],['T','Э'],['Y','Н'],['U','Г'],['I','Ш'],['O','Ү'],['P','З'],['[','К'],[']','Ъ']],
  [['A','Й'],['S','Ы'],['D','Б'],['F','Ө'],['G','А'],['H','Х'],['J','Р'],['K','О'],['L','Л'],[';','Д'],["'",'П']],
  [['Z','Я'],['X','Ч'],['C','С'],['V','М'],['B','И'],['N','Т'],['M','Ь'],[',','В'],['.','Ю']],
];

function MnKeyboard({ nextChar }: { nextChar: string }) {
  const upper = nextChar.toUpperCase();
  return (
    <div className="px-2 pb-3 pt-1 flex flex-col items-center gap-1">
      {MN_KEYBOARD.map((row, ri) => (
        <div key={ri} className="flex gap-1">
          {row.map(([latin, mn]) => {
            const isNext = mn === upper || latin === upper;
            return (
              <div key={latin}
                className="flex flex-col items-center justify-center rounded-md text-center transition-all"
                style={{
                  width: 30, height: 34,
                  background: isNext ? 'rgba(249,115,22,0.3)' : 'rgba(255,255,255,0.05)',
                  border: isNext ? '1px solid rgba(251,146,60,0.7)' : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: isNext ? '0 0 8px rgba(249,115,22,0.4)' : 'none',
                }}>
                <span className="text-[11px] font-black leading-none" style={{ color: isNext ? '#fbbf24' : '#94a3b8' }}>{mn}</span>
                <span className="text-[8px] leading-none mt-0.5" style={{ color: isNext ? '#fb923c' : '#475569' }}>{latin}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function MultiRace({ inviteCode, wordSource, duration = 120, playerName, initialPlayers, onExit }: Props) {
  const { syncTasks } = useGame();
  const [wordPool, setWordPool] = useState<string[]>([]);
  const [words, setWords] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [wIdx, setWIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [tLeft, setTLeft] = useState(duration);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [sTime, setSTime] = useState<number | null>(null);
  const [myWpm, setMyWpm] = useState(0);
  const [players, setPlayers] = useState<PlayerState[]>(
    initialPlayers.map((p) => ({ ...p, wordIndex: 0, wpm: 0, finished: false, rank: null, accuracy: null }))
  );
  const [results, setResults] = useState<RaceResult[] | null>(null);
  const [wordStats, setWordStats] = useState<WordStat[]>([]);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [myRetryReady, setMyRetryReady] = useState(false);

  const iRef = useRef<HTMLInputElement>(null);
  const tRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wcRef = useRef<HTMLDivElement>(null);
  const wordStartRef = useRef<number | null>(null);
  const hasSyncedResultsRef = useRef(false);
  const myToken = getToken();

  const finalizeResults = (incoming: RaceResult[]) => {
    const sorted = [...incoming].sort(
      (a, b) => (a.rank ?? 99) - (b.rank ?? 99) || (b.wpm ?? 0) - (a.wpm ?? 0),
    );
    setResults(sorted);
    setDone(true);
    if (!hasSyncedResultsRef.current) {
      hasSyncedResultsRef.current = true;
      syncTasks();
    }
  };

  async function hydrateResultsFromRoom(): Promise<boolean> {
    const res = await fetch(`/api/typeracer/room/${inviteCode}`);
    if (!res.ok) return false;

    const data = await res.json();
    const roomPlayers = Array.isArray(data.players) ? (data.players as RaceResult[]) : [];
    const roomFinished =
      data.status === 'FINISHED' ||
      (roomPlayers.length > 0 && roomPlayers.every((player) => player.wpm !== null));

    if (!roomFinished) return false;

    finalizeResults(roomPlayers);
    return true;
  }

  // Үгийн pool ачаалах (анх болон restart хийхэд)
  useEffect(() => {
    if (wordPool.length > 0) return;
    loadWords(wordSource).then((d) => {
      let seed = inviteCode.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      const rng = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return Math.abs(seed) / 0x7fffffff; };
      // 200 үг үүсгэх — практикт хэзээ ч дуусахгүй
      const pool: string[] = [];
      for (let i = 0; i < 200; i++) pool.push(d.words[Math.floor(rng() * d.words.length)]);
      setWordPool(pool);
      setWords(pool.slice(0, 60));
    });
  }, [wordSource, inviteCode]);

  // Үг дуусахад динамик нэмэх
  useEffect(() => {
    if (wIdx >= words.length - 20 && wordPool.length > words.length) {
      setWords(wordPool.slice(0, words.length + 40));
    }
  }, [wIdx, words.length, wordPool]);

  // Timer
  useEffect(() => {
    if (!started || done) return;
    tRef.current = setInterval(() => {
      setTLeft((p) => {
        if (p <= 1) { clearInterval(tRef.current!); handleDone(); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => { if (tRef.current) clearInterval(tRef.current); };
  }, [started, done]);

  // Pusher
  useEffect(() => {
    const pusher = getPusherClient();
    const ch = pusher.subscribe(`typeracer-${inviteCode}`);

    ch.bind('player-progress', (data: { guestToken: string; wordIndex: number; wpm: number }) => {
      setPlayers((prev) => prev.map((p) =>
        p.guestToken === data.guestToken ? { ...p, wordIndex: data.wordIndex, wpm: data.wpm } : p
      ));
    });

    ch.bind('player-finished', (data: { guestToken: string; wpm: number; accuracy: number; rank: number }) => {
      setPlayers((prev) => prev.map((p) =>
        p.guestToken === data.guestToken
          ? { ...p, finished: true, wpm: data.wpm, accuracy: data.accuracy, rank: data.rank }
          : p
      ));
    });

    ch.bind('game-ended', (data: { players: any[] }) => {
      finalizeResults(data.players as RaceResult[]);
    });

    ch.bind('retry-ready', (data: { readyCount: number }) => {
      setRetryCount(data.readyCount);
    });

    ch.bind('game-restarted', () => {
      // Бүх state-г reset хийх
      setResults(null);
      setDone(false);
      setStarted(false);
      setInput('');
      setWIdx(0);
      setTLeft(duration);
      setCorrect(0);
      setTotal(0);
      setSTime(null);
      setMyWpm(0);
      setWordStats([]);
      setRetryCount(0);
      setMyRetryReady(false);
      hasSyncedResultsRef.current = false;
      setPlayers((prev) => prev.map((p) => ({ ...p, wordIndex: 0, wpm: 0, finished: false, rank: null, accuracy: null })));
      // Үгийн pool-г дахин ачаалах
      setWords([]);
      setWordPool([]);
    });

    return () => { ch.unbind_all(); pusher.unsubscribe(`typeracer-${inviteCode}`); };
  }, [inviteCode, duration]);

  useEffect(() => {
    if (!done || results) return;

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      try {
        const foundResults = await hydrateResultsFromRoom();
        if (!cancelled && !foundResults) {
          timeoutId = setTimeout(poll, 1500);
        }
      } catch {
        if (!cancelled) {
          timeoutId = setTimeout(poll, 1500);
        }
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [done, results, inviteCode]);

  // Авто scroll
  useEffect(() => {
    if (!wcRef.current) return;
    const el = wcRef.current.querySelector('[data-active="true"]') as HTMLElement;
    if (el) {
      const c = wcRef.current;
      if (el.offsetTop > c.scrollTop + c.clientHeight - 50) c.scrollTop = el.offsetTop - 30;
    }
  }, [wIdx]);

  useEffect(() => { if (started) iRef.current?.focus(); }, [started]);

  async function sendProgress(wi: number, wpm: number) {
    await fetch(`/api/typeracer/room/${inviteCode}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestToken: myToken, wordIndex: wi, wpm }),
    });
  }

  async function handleDone() {
    if (done) return;
    setDone(true);
    if (tRef.current) clearInterval(tRef.current);
    const elapsed = sTime ? (Date.now() - sTime) / 60000 : 1;
    const timeSpend = sTime
      ? millisecondsToMinutes(Date.now() - sTime)
      : 0;
    const fw = Math.round((wIdx / elapsed) || 0);
    const fa = total > 0 ? Math.round((correct / total) * 100) : 100;
    setMyWpm(fw);
    const res = await fetch(`/api/typeracer/room/${inviteCode}/finish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestToken: myToken, wpm: fw, accuracy: fa, timeSpend }),
    });

    const data = await res.json().catch(() => null);
    if (res.ok && Array.isArray(data?.players) && data.players.length > 0) {
      finalizeResults(data.players as RaceResult[]);
    }
  }

  const cw = words[wIdx] ?? '';
  const acc = total > 0 ? Math.round((correct / total) * 100) : 100;
  const totalWords = words.length;
  const timeColor = tLeft <= 10 ? '#f87171' : tLeft <= 30 ? '#fbbf24' : '#f1f5f9';

  function handleKey(e: React.KeyboardEvent) {
    if (done) return;
    if (!started) {
      setStarted(true);
      setSTime(Date.now());
      wordStartRef.current = Date.now();
    }
    if (e.key === ' ') {
      e.preventDefault();
      if (input.toLowerCase() === cw.toLowerCase()) {
        // Үг бүрийн хурд хэмжих
        const now = Date.now();
        const ms = wordStartRef.current ? now - wordStartRef.current : 0;
        const wordWpm = ms > 0 ? Math.round((cw.length / 5) / (ms / 60000)) : 0;
        setWordStats((prev) => [...prev, { word: cw, ms, wpm: wordWpm }]);
        wordStartRef.current = now;

        setTotal((p) => p + cw.length);
        setCorrect((p) => p + cw.length);
        const ni = wIdx + 1;
        setWIdx(ni);
        setInput('');
        const elapsed = sTime ? (Date.now() - sTime) / 60000 : 0.001;
        const wpm = Math.round((ni / elapsed) || 0);
        setMyWpm(wpm);
        setPlayers((prev) => prev.map((p) => p.guestToken === myToken ? { ...p, wordIndex: ni, wpm } : p));
        sendProgress(ni, wpm);
      }
      return;
    }
    if (e.key === 'Backspace') { setInput((p) => p.slice(0, -1)); return; }
    if (e.key.length === 1) setInput((p) => p + e.key);
  }

  // Results screen
  if (results) {
    const myStats = wordStats.filter((s) => s.wpm > 0);
    const avgWpm = myStats.length > 0 ? Math.round(myStats.reduce((a, s) => a + s.wpm, 0) / myStats.length) : 0;
    const fastest = myStats.length > 0 ? myStats.reduce((a, b) => a.wpm > b.wpm ? a : b) : null;
    const slowest = myStats.length > 0 ? myStats.reduce((a, b) => a.wpm < b.wpm ? a : b) : null;
    const myResult = results.find((p) => p.guestToken === myToken);

    return (
      <div className="min-h-screen flex flex-col p-4 overflow-auto"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a2a6c 0%, #0d1b3e 50%, #060d1f 100%)' }}>
        <div className="max-w-[480px] w-full mx-auto flex flex-col gap-4 py-4">

          {/* Title */}
          <h2 className="text-2xl font-black text-center tracking-widest" style={{
            background: 'linear-gradient(135deg, #fbbf24, #f97316)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>🏁 ДҮН</h2>

          {/* Leaderboard */}
          <div className="flex flex-col gap-2">
            {results.map((p, i) => {
              const isMe = p.guestToken === myToken;
              const medal = ['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`;
              return (
                <div key={p.guestToken}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{
                    background: isMe ? 'rgba(249,115,22,0.12)' : 'rgba(255,255,255,0.04)',
                    border: isMe ? '1px solid rgba(251,146,60,0.4)' : '1px solid rgba(255,255,255,0.07)',
                  }}>
                  <span className="text-xl w-8 text-center">{medal}</span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-200">
                      {p.name ?? 'Тоглогч'} {isMe && <span className="text-orange-400">(Би)</span>}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-yellow-400">{p.wpm ?? 0} <span className="text-xs text-slate-500">WPM</span></p>
                    <p className="text-xs text-slate-500">{p.accuracy ?? 0}% нарийвчлал</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* My detailed stats */}
          {myStats.length > 0 && (
            <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">📊 Миний дэлгэрэнгүй</p>
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-3 gap-px" style={{ background: 'rgba(255,255,255,0.06)' }}>
                {[
                  { label: 'Нийт үг', value: myStats.length, color: '#818cf8' },
                  { label: 'Дундаж WPM', value: avgWpm, color: '#fbbf24' },
                  { label: 'Нарийвчлал', value: `${myResult?.accuracy ?? acc}%`, color: acc >= 90 ? '#34d399' : '#fb923c' },
                ].map((s) => (
                  <div key={s.label} className="py-3 text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <p className="text-lg font-black" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Fastest & slowest */}
              <div className="grid grid-cols-2 gap-px" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="px-4 py-3" style={{ background: 'rgba(52,211,153,0.06)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#34d399' }}>⚡ Хамгийн хурдан</p>
                  {fastest && (
                    <>
                      <p className="text-sm font-black text-white font-mono">"{fastest.word}"</p>
                      <p className="text-xs mt-0.5" style={{ color: '#34d399' }}>{fastest.wpm} WPM · {(fastest.ms / 1000).toFixed(1)}с</p>
                    </>
                  )}
                </div>
                <div className="px-4 py-3" style={{ background: 'rgba(248,113,113,0.06)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#f87171' }}>🐢 Хамгийн удаан</p>
                  {slowest && (
                    <>
                      <p className="text-sm font-black text-white font-mono">"{slowest.word}"</p>
                      <p className="text-xs mt-0.5" style={{ color: '#f87171' }}>{slowest.wpm} WPM · {(slowest.ms / 1000).toFixed(1)}с</p>
                    </>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Retry */}
          <div className="flex flex-col gap-2">
            <button
              onClick={async () => {
                if (myRetryReady) return;
                setMyRetryReady(true);
                setRetryCount((p) => p + 1);
                await fetch(`/api/typeracer/room/${inviteCode}/restart`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ guestToken: myToken }),
                });
              }}
              disabled={myRetryReady}
              className="w-full py-3.5 rounded-xl font-black text-white tracking-wider transition-all hover:scale-[1.02] disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', boxShadow: '0 4px 20px rgba(59,130,246,0.35)' }}>
              {myRetryReady ? `⏳ Хүлээж байна... (${retryCount}/${players.length})` : '🔄 Дахин тоглох'}
            </button>
            <button onClick={onExit}
              className="w-full py-3 rounded-xl font-semibold text-slate-500 tracking-wider transition-all hover:text-slate-300"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              ← Гарах
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-mono text-slate-200 flex flex-col cursor-text select-none"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, #0f1f4a 0%, #060d1f 70%)' }}
      onClick={() => iRef.current?.focus()}>

      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <button onClick={() => { if (tRef.current) clearInterval(tRef.current); onExit(); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-400 hover:text-white transition-all"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          ← Гарах
        </button>
        <span className="text-2xl font-black tabular-nums" style={{ color: timeColor,
          textShadow: tLeft <= 10 ? '0 0 16px rgba(248,113,113,0.7)' : tLeft <= 30 ? '0 0 12px rgba(251,191,36,0.5)' : 'none' }}>
          {Math.floor(tLeft / 60)}:{(tLeft % 60).toString().padStart(2, '0')}
        </span>
        <div className="flex gap-2">
          <div className="rounded-lg px-3 py-1.5 text-center" style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.15)' }}>
            <span className="text-base font-black block tabular-nums" style={{ color: '#fbbf24' }}>{myWpm}</span>
            <span className="text-[9px] text-yellow-700 uppercase tracking-wider font-bold">WPM</span>
          </div>
          <div className="rounded-lg px-3 py-1.5 text-center" style={{
            background: acc >= 90 ? 'rgba(52,211,153,0.08)' : 'rgba(251,146,60,0.08)',
            border: acc >= 90 ? '1px solid rgba(52,211,153,0.15)' : '1px solid rgba(251,146,60,0.15)',
          }}>
            <span className="text-base font-black block tabular-nums" style={{ color: acc >= 90 ? '#34d399' : '#fb923c' }}>{acc}%</span>
            <span className="text-[9px] uppercase tracking-wider font-bold" style={{ color: acc >= 90 ? '#065f46' : '#7c2d12' }}>ACC</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-[3px]" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div className="h-full transition-all duration-1000"
          style={{ width: `${Math.min((wIdx / totalWords) * 100, 100)}%`, background: 'linear-gradient(90deg, #f97316, #fbbf24)', boxShadow: '0 0 8px rgba(249,115,22,0.5)' }} />
      </div>

      {/* Players progress */}
      <div className="px-4 pt-3 pb-2 flex flex-col gap-2">
        {players.map((p, i) => {
          const pct = Math.min((p.wordIndex / Math.max(totalWords, 1)) * 100, 100);
          const isMe = p.guestToken === myToken;
          return (
            <div key={p.guestToken}>
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-semibold" style={{ color: isMe ? '#fb923c' : '#94a3b8' }}>
                  {EMOJI[i]} {p.name ?? 'Тоглогч'} {isMe && '(Би)'}
                </span>
                <span className="text-xs font-bold tabular-nums" style={{ color: isMe ? '#fbbf24' : '#64748b' }}>
                  {p.finished ? `🏁 ${p.wpm} WPM` : `${p.wpm} WPM`}
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    background: isMe ? 'linear-gradient(90deg, #f97316, #fbbf24)' : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                  }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Words */}
      <div ref={wcRef} className="flex-1 mx-4 mb-2 p-4 rounded-xl overflow-auto"
        style={{ maxHeight: '35vh', minHeight: 80, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ lineHeight: 2.4 }}>
          {words.map((w, wi) => {
            const isA = wi === wIdx, isP = wi < wIdx, dist = wi - wIdx;
            const opacity = isP ? 0.5 : isA ? 1 : dist === 1 ? 0.45 : dist === 2 ? 0.27 : dist === 3 ? 0.15 : 0.07;
            return (
              <span key={wi} data-active={isA ? 'true' : 'false'}
                style={{ display: 'inline-block', marginRight: 10, marginBottom: 4, opacity, transition: 'opacity 0.25s',
                  borderBottom: isA ? '2px solid rgba(249,115,22,0.5)' : 'none' }}>
                {w.split('').map((ch, ci) => {
                  let col = '#c8d8f0';
                  if (isP) col = '#4ade80';
                  if (isA) {
                    if (ci < input.length) col = input[ci]?.toLowerCase() === ch.toLowerCase() ? '#4ade80' : '#f87171';
                    else if (ci === input.length) col = '#ffffff';
                  }
                  return (
                    <span key={ci} style={{ color: col, fontSize: 22, fontFamily: "'Geist Mono',monospace",
                      fontWeight: isA && ci === input.length ? 700 : 500,
                      borderBottom: isA && ci === input.length ? '2px solid #f97316' : 'none' }}>
                      {ch}
                    </span>
                  );
                })}
                {isA && input.length > w.length && (
                  <span style={{ color: '#f87171', fontSize: 22, fontFamily: "'Geist Mono',monospace" }}>
                    {input.slice(w.length)}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Input */}
      <div className="px-4 pt-1" style={{ paddingBottom: wordSource.startsWith('mn') ? 2 : 16 }}>
        <input
          ref={iRef} value={input} onKeyDown={handleKey} onChange={() => {}}
          placeholder={started ? 'бичнэ үү...' : '⌨️ бичиж эхлээрэй...'}
          autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false}
          className="w-full px-4 py-3 rounded-xl text-white text-lg font-mono tracking-wider outline-none transition-all"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}
          onFocus={(e) => { e.target.style.borderColor = 'rgba(249,115,22,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(249,115,22,0.1)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; e.target.style.boxShadow = 'none'; }}
        />
      </div>

      {/* Mongolian keyboard */}
      {wordSource.startsWith('mn') && (
        <div>
          <div className="flex justify-center pb-1">
            <button
              onClick={() => setShowKeyboard((v) => !v)}
              className="text-[11px] font-semibold px-3 py-1 rounded-lg transition-all"
              style={{
                background: showKeyboard ? 'rgba(249,115,22,0.15)' : 'rgba(255,255,255,0.04)',
                border: showKeyboard ? '1px solid rgba(251,146,60,0.4)' : '1px solid rgba(255,255,255,0.08)',
                color: showKeyboard ? '#fb923c' : '#64748b',
              }}>
              {showKeyboard ? '⌨️ Гар нуух' : '⌨️ Монгол гар харуулах'}
            </button>
          </div>
          {showKeyboard && (
            <MnKeyboard nextChar={cw[input.length] ?? ''} />
          )}
        </div>
      )}
    </div>
  );
}
