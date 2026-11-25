'use client';

import { gql, useQuery } from '@apollo/client';
import { useUser } from '@clerk/nextjs';
import Header from './Header';
import RankBrawler from './RankBrawler';
import { LeaderboardResponse, Player } from './Types';
import RankGrid from './RankGrid';

export const GET_LEADERBOARD = gql`
  query GetLeaderboard {
    leaderboard {
      id
      name
      xp
      wins
      rank
      accuracy
      avatarId
    }
  }
`;

export default function Leaderboard() {
  const { data, error } = useQuery<LeaderboardResponse>(GET_LEADERBOARD);

  const { user } = useUser();
  const currentUserId = user?.id;

  if (error) {
    return <div className="text-red-400">{error.message}</div>;
  }

  const sorted = [...(data?.leaderboard ?? [])].sort(
    (a, b) => b.xp - a.xp || (b.wins ?? 0) - (a.wins ?? 0),
  );

  const avatarMap: Record<number, string> = {
    1: '/avatars/rookie.png',
    2: '/avatars/warrior.png',
    3: '/avatars/expert.png',
    4: '/avatars/epic.png',
    5: '/avatars/legend.png',
  };

  const rankConfig = [
    { min: 0, max: 999, name: 'Rookie' },
    { min: 1000, max: 2499, name: 'Warrior' },
    { min: 2500, max: 4999, name: 'Expert' },
    { min: 5000, max: 9999, name: 'Epic' },
    { min: 10000, max: Infinity, name: 'Legend' },
  ];

  function getRankNameFromXP(xp: number) {
    return rankConfig.find((r) => xp >= r.min && xp <= r.max)?.name ?? 'Rookie';
  }

  const leaderboard: Player[] = sorted.map((u, i) => ({
    id: u.id,
    username: u.name,
    xp: u.xp,
    wins: u.wins ?? 0,
    accuracy: u.accuracy ?? 0,

    rank: i + 1,

    avatarId: u.avatarId ?? 1,
    avatar: avatarMap[u.avatarId ?? 1],

    rankName: getRankNameFromXP(u.xp),
  }));

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  const currentUser = leaderboard.find((u) => u.id === currentUserId);

  return (
    <div className="min-h-screen bg-[#0c0d16] text-white p-10">
      <Header />

      <div className="flex justify-center items-end gap-10 mb-20">
        {top3[1] && <Card player={top3[1]} />}
        {top3[0] && <Card player={top3[0]} highlight />}
        {top3[2] && <Card player={top3[2]} />}
      </div>

      <div className="max-w-4xl mx-auto">
        <RankBrawler />

        <div className="h-100 overflow-y-auto scroll-container">
          <RankGrid players={rest} currentUser={currentUser} />
        </div>
      </div>
    </div>
  );
}

function Card({ player, highlight }: { player: Player; highlight?: boolean }) {
  return (
    <div
      className={`
      relative w-56 p-6 rounded-3xl text-center transition
      backdrop-blur-2xl bg-white/5 border border-white/10
      hover:scale-105
      ${highlight ? 'scale-110 z-10' : ''}
      ${
        player.rank === 1
          ? 'bg-linear-to-b from-yellow-400/40  to-yellow-500/5 shadow-[0_0_60px_rgba(255,215,0,0.6)]'
          : player.rank === 2
            ? 'bg-linear-to-b from-cyan-400/40 to-cyan-500/5 shadow-[0_0_50px_rgba(0,255,255,0.5)]'
            : 'bg-linear-to-b from-pink-400/40 to-pink-500/5 shadow-[0_0_50px_rgba(255,0,255,0.5)]'
      }
      `}
    >
      {player.rank === 1 && (
        <img
          src="/crown.png"
          className="absolute w-12 h-12 -top-6 left-1/2 -translate-x-1/2"
        />
      )}

      <p className="text-2xl font-pixel neon">#{player.rank}</p>
      <img src={player.avatar} className="w-30 h-50 mx-auto" />
      <h3 className="font-pixel neon">{player.username}</h3>
    </div>
  );
}
