'use client';
import { useGame } from '@/app/context/GameContext';
import { MultiPlayer } from './gameConstants';

const MAX_PLAYERS = 6;

interface Props {
  gift: string;
  penalty: string;
  onGiftChange: (v: string) => void;
  onPenaltyChange: (v: string) => void;
  onStart: () => void;
  onReady: () => void;
  roomCode: string;
  isHost: boolean;
  multiPlayers: MultiPlayer[];
  guestToken: string;
  playerName: string;
  gameMode: 'solo' | 'multi';
}

export default function Lobby({
  gift, penalty, onGiftChange, onPenaltyChange, onStart, onReady,
  roomCode, isHost, multiPlayers, guestToken, playerName, gameMode,
}: Props) {
  const { currentAvatar } = useGame();

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    navigator.clipboard.writeText(roomCode).catch(() => {});
    const btn = e.currentTarget;
    btn.textContent = 'OK!';
    setTimeout(() => { btn.textContent = 'COPY'; }, 1500);
  };

  const totalPlayers    = gameMode === 'solo' ? 1 : multiPlayers.length;
  const maxSlots        = gameMode === 'solo' ? 1 : MAX_PLAYERS;
  const otherPlayers    = multiPlayers.filter(p => p.guestToken !== guestToken);
  const emptySlots      = Math.max(0, MAX_PLAYERS - multiPlayers.length);
  const currentPlayer   = multiPlayers.find(p => p.guestToken === guestToken);
  const isSelfReady     = currentPlayer?.isReady ?? false;

  return (
    <div>
      {/* Title */}
      <div
        className="px-4 py-2 border-b border-white/5"
        style={{ background: 'linear-gradient(135deg, rgba(243,156,18,0.08), rgba(13,13,26,0))' }}
      >
        <div className="text-[#f39c12] text-sm font-bold tracking-widest">RUNNING MAN</div>
        <div className="text-slate-600 text-[9px]">
          {gameMode === 'solo' ? 'дангаар горим' : 'олон тоглогч горим'}
        </div>
      </div>

      {/* Room code — multi only */}
      {gameMode === 'multi' && (
        <div className="px-4 py-1.5 border-b border-white/5 flex items-center justify-between bg-black/20">
          <div>
            <div className="text-slate-600 text-[9px] tracking-widest uppercase">Room Code</div>
            <div className="text-[#f39c12] text-lg font-black tracking-[6px]">{roomCode}</div>
          </div>
          <button
            onClick={handleCopy}
            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[#f39c12] text-[10px] font-semibold px-3 py-1 cursor-pointer transition-colors"
          >COPY</button>
        </div>
      )}

      {/* Players section */}
      <div className="px-3 pt-2 pb-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-slate-500 text-[9px] font-semibold uppercase tracking-widest">Тоглогчид</span>
          <span className="text-[10px] font-bold">
            <span className="text-[#f39c12]">{totalPlayers}</span>
            <span className="text-slate-600">/{maxSlots}</span>
          </span>
        </div>

        <div className="space-y-1">
          {/* Current user — always first */}
          <div
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
            style={{ background: 'rgba(243,156,18,0.08)', border: '1px solid rgba(243,156,18,0.18)' }}
          >
            <img src={currentAvatar.image} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
            <span className="text-white text-[11px] font-semibold flex-1 truncate">{playerName}</span>
            <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded-full"
              style={{ background: 'rgba(243,156,18,0.15)', color: '#f39c12' }}>
              {gameMode === 'solo' ? 'solo' : isHost ? 'host' : isSelfReady ? 'ready' : 'waiting'}
            </span>
          </div>

          {/* Other players (multi only) */}
          {gameMode === 'multi' && otherPlayers.map(p => (
            <div
              key={p.guestToken}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center bg-white/5">
                <span className="text-xs">👤</span>
              </div>
              <span className="text-slate-300 text-[11px] flex-1 truncate">{p.name}</span>
              <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded-full"
                style={p.isReady
                  ? { background: 'rgba(46,204,113,0.12)', color: '#2ecc71' }
                  : { background: 'rgba(255,255,255,0.05)', color: '#64748b' }}>
                {p.isReady ? 'ready' : 'waiting'}
              </span>
            </div>
          ))}

          {/* Empty slots (multi only) */}
          {gameMode === 'multi' && Array.from({ length: emptySlots }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
              style={{ background: 'rgba(255,255,255,0.015)', border: '1px dashed rgba(255,255,255,0.06)' }}
            >
              <div className="w-6 h-6 rounded-full flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)' }} />
              <span className="text-slate-700 text-[10px]">хүлээж байна...</span>
            </div>
          ))}
        </div>
      </div>

      {/* Gift / Penalty — multi only */}
      {gameMode === 'multi' && (
        <div className="px-3 pt-1">
          <div className="rounded-lg p-2.5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-500 text-[9px] font-semibold uppercase tracking-widest">Gift / Penalty</span>
              <span className={`rounded-full text-[8px] font-bold px-2 py-0.5 ${
                isHost
                  ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-700/30'
                  : 'bg-red-900/30 text-red-400 border border-red-700/30'
              }`}>
                {isHost ? 'HOST' : 'GUEST'}
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 text-[9px] w-12 shrink-0">Gift</span>
                <input
                  className="flex-1 bg-white/5 border border-white/8 rounded-md text-slate-200 text-[10px] px-2 py-1 outline-none disabled:opacity-40 disabled:cursor-not-allowed focus:border-amber-500/40 transition-colors"
                  value={gift}
                  onChange={e => onGiftChange(e.target.value)}
                  disabled={!isHost}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-600 text-[9px] w-12 shrink-0">Penalty</span>
                <input
                  className="flex-1 bg-white/5 border border-white/8 rounded-md text-slate-200 text-[10px] px-2 py-1 outline-none disabled:opacity-40 disabled:cursor-not-allowed focus:border-amber-500/40 transition-colors"
                  value={penalty}
                  onChange={e => onPenaltyChange(e.target.value)}
                  disabled={!isHost}
                />
              </div>
            </div>
            {!isHost && (
              <p className="text-slate-700 text-[8px] mt-1.5 text-center">зөвхөн host өөрчлөх боломжтой</p>
            )}
          </div>
        </div>
      )}

      {/* Start / Ready buttons */}
      <div className="px-3 py-3 space-y-2">
        {gameMode === 'solo' ? (
          <button
            onClick={onStart}
            className="w-full py-2.5 rounded-xl font-bold text-[12px] tracking-widest text-[#111] transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #f39c12, #e08e0b)' }}
          >START</button>
        ) : isHost ? (
          <button
            onClick={onStart}
            className="w-full py-2.5 rounded-xl font-bold text-[12px] tracking-widest text-[#111] transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #f39c12, #e08e0b)' }}
          >START</button>
        ) : (
          <>
            <button
              onClick={onReady}
              disabled={isSelfReady}
              className="w-full py-2.5 rounded-xl font-bold text-[12px] tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
              style={{
                background: isSelfReady
                  ? 'rgba(46,204,113,0.12)'
                  : 'linear-gradient(135deg, rgba(46,204,113,0.3), rgba(39,174,96,0.2))',
                border: '1px solid rgba(46,204,113,0.4)',
                color: '#2ecc71',
              }}
            >{isSelfReady ? '✓ БЭЛЭН' : 'БЭЛЭН'}</button>
            <div className="w-full py-1.5 rounded-lg text-[10px] tracking-widest text-slate-600 text-center"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              HOST ЭХЛЭХИЙГ ХҮЛЭЭЖ БУЙ...
            </div>
          </>
        )}
      </div>
    </div>
  );
}
