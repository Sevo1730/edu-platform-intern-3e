import { Player } from './Types';
import { useEffect, useRef } from 'react';

type Props = {
  players: Player[];
  currentUser?: Player;
  showCurrentUser?: boolean;
};

export default function RankGrid({
  players,
  currentUser,
  showCurrentUser,
}: Props) {
  const userRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!userRef.current) return;

    const container = userRef.current.closest(
      '.scroll-container',
    ) as HTMLElement;

    if (!container) return;

    const userTop = userRef.current.offsetTop;
    const userHeight = userRef.current.offsetHeight;
    const containerHeight = container.clientHeight;

    const scrollTo = userTop - containerHeight / 2 + userHeight / 2;

    container.scrollTo({
      top: scrollTo,
      behavior: 'smooth',
    });
  }, [currentUser]);

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden">
      {players.map((u) => {
        const isYou = u.id === currentUser?.id;

        return (
          <div
            key={u.id}
            ref={isYou ? userRef : null}
            className={`
              flex items-center justify-between px-6 py-4 border-b border-white/5 transition
              ${
                isYou
                  ? 'bg-cyan-500/10 border-cyan-400/30 shadow-[0_0_20px_rgba(94,246,255,0.5)]'
                  : 'hover:bg-white/10'
              }
            `}
          >
            <div className="flex items-center gap-4">
              <span className="text-white/40 font-pixel text-xs w-8">
                #{u.rank}
              </span>

              <div className="flex items-center gap-3 min-w-45">
                <img
                  src={u.avatar}
                  className="w-9 h-9 rounded-md object-cover"
                />

                <div className="flex flex-col">
                  <span
                    className={`
                      text-[8px] uppercase tracking-widest font-pixel
                      ${
                        u.rankName === 'Legend'
                          ? 'text-yellow-300'
                          : u.rankName === 'Epic'
                            ? 'text-pink-300'
                            : u.rankName === 'Expert'
                              ? 'text-orange-300'
                              : u.rankName === 'Warrior'
                                ? 'text-cyan-300'
                                : 'text-green-300'
                      }
                    `}
                  >
                    {u.rankName}
                  </span>

                  <p className="text-xs font-pixel flex items-center gap-2">
                    {u.username}

                    {isYou && (
                      <span className="text-[8px] px-2 py-0.5 rounded bg-cyan-400/20 border border-cyan-400/30 text-cyan-300">
                        YOU
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-10 pr-6 text-[10px] font-pixel">
              <span className="w-12 text-right">{u.wins}</span>

              <span className="w-16 text-right">{u.accuracy}%</span>

              <span className="w-20 text-right text-yellow-300">
                {u.xp.toLocaleString()}
              </span>
            </div>
          </div>
        );
      })}

      {showCurrentUser && currentUser && (
        <div className="border-t border-white/10 mt-2">
          <div className="px-6 py-3 text-xs text-white/40 font-pixel">
            Your Rank
          </div>

          <div className="flex items-center justify-between px-6 py-4 bg-cyan-500/10 border border-cyan-400/30 rounded-xl mx-4 mb-4 shadow-[0_0_20px_rgba(94,246,255,0.4)]">
            <div className="flex items-center gap-4">
              <span className="text-cyan-300 w-8 font-pixel text-xs">
                #{currentUser.rank}
              </span>

              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatar}
                  className="w-9 h-9 rounded-md object-cover"
                />

                <div className="flex flex-col">
                  <span className="text-[8px] uppercase tracking-widest font-pixel text-cyan-300">
                    {currentUser.rankName}
                  </span>

                  <p className="text-xs font-pixel flex items-center gap-2">
                    {currentUser.username}

                    <span className="text-[8px] px-2 py-0.5 rounded bg-cyan-400/20 border border-cyan-400/30 text-cyan-300">
                      YOU
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-10 text-[10px] font-pixel">
              <span className="w-12 text-right">{currentUser.wins}</span>

              <span className="w-16 text-right">{currentUser.accuracy}%</span>

              <span className="w-20 text-right text-yellow-300">
                {currentUser.xp.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
