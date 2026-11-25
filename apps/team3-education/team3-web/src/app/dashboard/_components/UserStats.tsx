'use client';

import { GET_USER_RECENT_BATTLES } from '@/graphql/queries/get-battles';
import { useQuery } from '@apollo/client';
import { BattleRow } from './BattleRow';
import { pixel } from '@/app/logbook/_parts/EyeBrow';

type User = {
  id: string;
  name: string;
  wins?: number | null;
  accuracy?: number | null;
  rank: string | number;
};

type Props = {
  user: User;
};

type BattleUser = {
  id: string;
  name: string;
};

type Battle = {
  id: string;
  player1Id: string;
  player2Id: string;
  winnerId?: string | null;
  createdAt: string;
  player1?: BattleUser | null;
  player2?: BattleUser | null;
  winner?: BattleUser | null;
};

export default function OverallStats({ user }: Props) {
  const wins = user.wins ?? 0;
  const accuracy =
    typeof user.accuracy === 'number' ? Math.round(user.accuracy) : 0;

  const { data, loading, error } = useQuery(GET_USER_RECENT_BATTLES, {
    variables: {
      userId: user.id,
    },
  });

  const recentBattles: Battle[] = data?.userRecentBattles ?? [];

  return (
    <section className="flex h-full w-full flex-col rounded-[28px] border border-white/10 bg-[#353443]/95 p-5 text-white shadow-2xl sm:p-6">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2
          className={`${pixel.className} text-l tracking-[0.25em] text-cyan-300 sm:text-xl sm:tracking-[0.35em] `}
        >
          WELCOME BACK
        </h2>

        <p className="font-mono text-xs tracking-[0.25em] text-white/40 sm:text-sm">
          ALL TIME
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatBox
          title="WINS"
          value={wins}
          sub="total wins"
          color="text-cyan-300"
        />
        <StatBox
          title="ACCURACY"
          value={`${accuracy}%`}
          sub="overall accuracy"
          color="text-lime-300"
        />
        <StatBox
          title="RANK"
          value={`${user.rank}`}
          sub="overall rank"
          color="text-yellow-300"
        />
      </div>

      <div className="flex flex-1 flex-col rounded-[28px] border border-white/10 bg-[#3a3848]  sm:p-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3
            className={`${pixel.className} text-sm tracking-[0.25em] text-cyan-300 sm:tracking-[0.35em] `}
          >
            ◆ RECENT BATTLES
          </h3>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-2 max-h-[500px]">
          {!loading &&
            !error &&
            recentBattles.map((battle) => (
              <BattleRow
                key={battle.id}
                battle={battle}
                currentUserId={user.id}
              />
            ))}
        </div>
      </div>
    </section>
  );
}

function StatBox({
  title,
  value,
  sub,
  color,
}: {
  title: string;
  value: string | number;
  sub: string;
  color: string;
}) {
  return (
    <div className="rounded-[22px] border border-white/10 bg-[#3a3848] p-5 sm:p-6">
      <p className="font-mono text-xs font-bold tracking-[0.25em] text-white/40 sm:text-sm">
        {title}
      </p>

      <p className={`mt-3 text-3xl font-bold sm:text-4xl ${color}`}>{value}</p>

      <p className="mt-2 text-sm text-white/50">{sub}</p>
    </div>
  );
}
