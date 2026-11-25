'use client';

import { pixel } from '@/app/logbook/_parts/EyeBrow';
import { GET_RANKS } from '@/graphql/queries/get-rank';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';

type User = {
  id: string;
  name: string;
  xp: number;
  rank: string | number;
  streak?: number | null;
  coins?: number;
  wins?: number | null;
  accuracy?: number | null;
  avatarId?: number | null;
  avatar?: {
    id: number;
    name: string;
  } | null;
};

type Props = {
  user: User;
};

const getAvatarById = (avatarId?: number | null) => {
  switch (avatarId) {
    case 1:
      return '/avatars/rookie.png';
    case 2:
      return '/avatars/warrior.png';
    case 3:
      return '/avatars/expert.png';
    case 4:
      return '/avatars/epic.png';
    case 5:
      return '/avatars/legend.png';
    default:
      return '/avatars/rookie.png';
  }
};

export default function ProfileCard({ user }: Props) {
  const { data } = useQuery(GET_RANKS);
  const router = useRouter();

  type Rank = {
    name: string;
    maxXp?: number | null;
  };

  const ranks: Rank[] | undefined = data?.ranks;
  const currentRank = ranks?.find((r: Rank) => r.name === user.rank);
  const nextLevelXp = currentRank?.maxXp;

  const progress = Math.max(
    0,
    Math.min(((user.xp ?? 0) / (nextLevelXp ?? 1)) * 100, 100),
  );

  const avatarSrc = getAvatarById(user.avatarId);

  return (
    <aside className="flex h-full w-full flex-col rounded-[28px] border border-white/10 bg-[#353443]/95 p-5 text-white shadow-2xl sm:p-6">
      <p
        className={`${pixel.className} text-sm tracking-[0.25em] text-cyan-300 sm:tracking-[0.35em] `}
      >
        ◆ OPERATOR
      </p>

      <div className="flex flex-1 flex-col justify-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-32 w-32 items-center justify-center rounded-3xl border border-cyan-300/50 bg-[#1f212b] shadow-[0_0_25px_rgba(103,232,249,0.35)] sm:h-40 sm:w-40">
            <img
              src={avatarSrc}
              alt="Avatar"
              className="h-full w-full rounded-3xl object-contain p-2"
            />
          </div>
        </div>

        <h2
          className={`${pixel.className} text-sm tracking-[0.25em] text-cyan-300 sm:tracking-[0.35em] text-center`}
        >
          {user.name}
        </h2>

        <p className="text-center text-sm text-white/60">{user.rank}</p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <div className="rounded-full border border-yellow-300 px-4 py-1 text-sm text-yellow-300">
            {user.coins ?? 0} coins
          </div>
          <div className="rounded-full border border-pink-300 px-4 py-1 text-sm text-pink-300">
            🔥 {user.streak ?? 0}D STREAK
          </div>
        </div>

        <div className="mt-8 text-sm text-white/60">
          XP · {user.xp ?? 0} / {nextLevelXp}
        </div>

        <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-black/40">
          <div
            className="h-full bg-gradient-to-r from-cyan-300 to-pink-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          className="mt-8 w-full rounded-xl border border-white/20 py-3 text-white/80 transition hover:bg-white/10"
          onClick={() => router.push('/Avatarselect')}
        >
          ⚒ Customize Avatar
        </button>
      </div>
    </aside>
  );
}
