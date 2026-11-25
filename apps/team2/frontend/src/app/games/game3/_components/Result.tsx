import { GameResult } from './gameConstants';

interface Props {
  result: GameResult;
  gameMode: 'solo' | 'multi';
}

export default function Result({ result, gameMode }: Props) {
  const stats = [
    { label: 'SCORE', value: String(result.score), color: '#f39c12' },
    { label: 'COINS', value: `+${result.coins}`,   color: '#f1c40f' },
    ...(gameMode === 'multi'
      ? [{ label: result.won ? 'GIFT:' : 'PENALTY:', value: result.won ? result.gift : result.penalty, color: result.won ? '#2ecc71' : '#e74c3c' }]
      : []),
  ];

  return (
    <div>
      <div className="bg-[#1a1a2e] px-5 py-4 text-center border-b border-[#111]">
        <div className="text-base tracking-widest mb-0.5" style={{ color: result.won ? '#f39c12' : '#e74c3c' }}>
          {result.won ? 'ЯЛАГЧ!' : 'GAME OVER'}
        </div>
        {gameMode === 'multi' && !result.won && result.winnerName && (
          <div className="text-[#f39c12] text-[10px] font-semibold mt-1">
            🏆 {result.winnerName}
          </div>
        )}
        <div className="text-[#555] text-[7px] tracking-tight mt-0.5">
          {gameMode === 'solo'
            ? 'дараагийн удаа амжилт хүснэ'
            : (result.won ? 'бусад хожигдлоо' : 'дараагийн удаа амжилт хүснэ')}
        </div>
      </div>

      <div className="p-3">
        <div className="bg-[#0d0d1a] rounded-lg p-2 mb-3">
          <div className="text-[#333] text-[7px] tracking-widest mb-2">ҮНДСЭН ҮЗҮҮЛЭЛТ</div>
          {stats.map(({ label, value, color }, i) => (
            <div key={label} className={`flex justify-between items-center py-1 ${i < stats.length - 1 ? 'border-b border-[#1a1a1a]' : ''}`}>
              <span className="text-[#555] text-[7px]">{label}</span>
              <span className="text-[9px] font-bold" style={{ color }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
