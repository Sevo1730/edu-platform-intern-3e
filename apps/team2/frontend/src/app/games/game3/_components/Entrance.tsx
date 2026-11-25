'use client';
import { useState } from 'react';

interface Props {
  onSolo:       (name: string) => void;
  onCreateRoom: (name: string) => Promise<void>;
  onJoinRoom:   (name: string, code: string) => Promise<void>;
}

export default function Entrance({ onSolo, onCreateRoom, onJoinRoom }: Props) {
  const [name,      setName]      = useState('');
  const [mode,      setMode]      = useState<'select' | 'join'>('select');
  const [joinCode,  setJoinCode]  = useState('');
  const [nameError, setNameError] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [loading,   setLoading]   = useState(false);

  const trimmed = name.trim();

  const checkName = () => {
    if (!trimmed) { setNameError(true); return false; }
    setNameError(false);
    return true;
  };

  const handleSolo = () => {
    if (!checkName()) return;
    onSolo(trimmed);
  };

  const handleCreate = async () => {
    if (!checkName()) return;
    setLoading(true);
    setJoinError('');
    try {
      await onCreateRoom(trimmed);
    } catch (e: any) {
      setJoinError(e.message ?? 'Алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!checkName()) return;
    if (joinCode.length < 4) return;
    setLoading(true);
    setJoinError('');
    try {
      await onJoinRoom(trimmed, joinCode.toUpperCase());
    } catch (e: any) {
      setJoinError(e.message ?? 'Өрөө олдсонгүй');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a1a3e 0%, #0d0d1f 50%, #060610 100%)' }}
    >
      <div className="w-full max-w-[360px] flex flex-col items-center gap-5">

        {/* Title */}
        <div className="text-center">
          <h1
            className="text-4xl font-black tracking-[0.2em]"
            style={{
              background: 'linear-gradient(135deg, #f39c12, #e67e22, #f1c40f)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 24px rgba(243,156,18,0.45))',
            }}
          >
            RUNNING MAN
          </h1>
          <p className="text-slate-500 text-xs tracking-widest mt-1 uppercase">горим сонгох</p>
        </div>

        {/* Name input */}
        <div className="w-full">
          <label className="text-slate-400 text-xs font-semibold tracking-widest uppercase mb-1.5 block">
            Таны нэр
          </label>
          <input
            value={name}
            onChange={e => { setName(e.target.value); if (nameError) setNameError(false); }}
            placeholder="Нэрээ оруулна уу..."
            maxLength={15}
            className="w-full px-4 py-2.5 rounded-lg text-white text-sm font-medium outline-none transition-all"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${nameError ? 'rgba(239,68,68,0.7)' : 'rgba(255,255,255,0.12)'}`,
            }}
            onFocus={e  => { e.target.style.borderColor = 'rgba(243,156,18,0.6)'; }}
            onBlur={e   => { e.target.style.borderColor = nameError ? 'rgba(239,68,68,0.7)' : 'rgba(255,255,255,0.12)'; }}
          />
          {nameError && (
            <p className="text-red-400 text-xs mt-1">Нэрээ оруулна уу</p>
          )}
        </div>

        {mode === 'select' ? (
          <>
            {/* Solo */}
            <button
              onClick={handleSolo}
              className="w-full py-5 rounded-2xl flex flex-col items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, rgba(243,156,18,0.15), rgba(230,126,34,0.1))',
                border: '1px solid rgba(243,156,18,0.3)',
                boxShadow: '0 4px 24px rgba(243,156,18,0.12)',
              }}
            >
              <span className="text-3xl">🧍</span>
              <span className="text-white font-black text-lg tracking-wider">ДАНГААР</span>
              <span className="text-slate-500 text-xs">Хэр удаан тэсэж чадах вэ?</span>
            </button>

            {/* Multiplayer */}
            <button
              onClick={() => setMode('join')}
              className="w-full py-5 rounded-2xl flex flex-col items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(139,92,246,0.1))',
                border: '1px solid rgba(168,85,247,0.3)',
                boxShadow: '0 4px 24px rgba(168,85,247,0.12)',
              }}
            >
              <span className="text-3xl">👥</span>
              <span className="text-white font-black text-lg tracking-wider">ОЛОН ТОГЛОГЧ</span>
              <span className="text-slate-500 text-xs">Найзуудтайгаа өрсөлд</span>
              <span className="text-purple-400 text-xs font-semibold">хамгийн багадаа 2 · дээд тал 6 хүн</span>
            </button>
          </>
        ) : (
          <>
            {/* Create room */}
            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full py-4 rounded-2xl flex flex-col items-center gap-1 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              style={{
                background: 'linear-gradient(135deg, rgba(243,156,18,0.15), rgba(230,126,34,0.1))',
                border: '1px solid rgba(243,156,18,0.3)',
                boxShadow: '0 4px 24px rgba(243,156,18,0.1)',
              }}
            >
              <span className="text-white font-black text-base tracking-wider">
                {loading ? '⏳ Үүсгэж байна...' : '🏠 ROOM ҮҮСГЭХ'}
              </span>
              <span className="text-slate-500 text-xs">Код үүсгэж найздаа илгээнэ</span>
            </button>

            {/* Join room */}
            <div className="w-full space-y-2">
              <input
                className="w-full px-4 py-3 rounded-lg text-center text-[#f39c12] text-2xl font-black outline-none tracking-[10px] transition-all"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
                maxLength={4}
                value={joinCode}
                onChange={e => { setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); setJoinError(''); }}
                placeholder="0000"
                onFocus={e => { e.target.style.borderColor = 'rgba(243,156,18,0.6)'; }}
                onBlur={e  => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; }}
              />
              <button
                onClick={handleJoin}
                disabled={joinCode.length < 4 || loading}
                className="w-full py-3 rounded-xl font-bold text-sm tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: joinCode.length >= 4
                    ? 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(139,92,246,0.2))'
                    : 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(168,85,247,0.4)',
                  color: '#c084fc',
                }}
              >
                {loading ? '⏳ Нэвтэрч байна...' : '🔑 ROOM-Д НЭВТРЭХ'}
              </button>
              {joinError && <p className="text-red-400 text-xs text-center">{joinError}</p>}
            </div>

            <button
              onClick={() => { setMode('select'); setJoinCode(''); setJoinError(''); }}
              className="text-slate-500 text-xs hover:text-slate-300 transition-colors"
            >
              ← Буцах
            </button>
          </>
        )}
      </div>
    </div>
  );
}
