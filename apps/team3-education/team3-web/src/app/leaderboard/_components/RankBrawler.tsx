'use client';

export default function RankBrawler() {
  return (
    <div className="flex justify-between text-xs uppercase tracking-wider text-white/40 px-10 mb-3">
      <span className="px-8 font-pixel neon">Rank Brawler</span>
      <div className="flex px-4 gap-12 font-pixel neon">
        <span className="font-pixel neon">Wins</span>
        <span className="font-pixel neon">Accuracy</span>
        <span className="font-pixel neon">XP</span>
      </div>
    </div>
  );
}
