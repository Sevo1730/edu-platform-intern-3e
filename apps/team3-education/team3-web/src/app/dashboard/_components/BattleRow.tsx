import { GET_USER_BY_ID } from '@/graphql/queries/get-user-by-id';
import { useQuery } from '@apollo/client';

interface Battle {
  player1Id: string;
  player2Id: string;
  winnerId?: string | null;
  createdAt: string;
}

export function BattleRow({
  battle,
  currentUserId,
}: {
  battle: Battle;
  currentUserId: string;
}) {
  const opponentId =
    battle.player1Id === currentUserId ? battle.player2Id : battle.player1Id;

  const { data } = useQuery(GET_USER_BY_ID, {
    variables: { id: opponentId },
    skip: !opponentId,
  });

  const isWin = battle.winnerId === currentUserId;

  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#353443] px-4 py-3">
      <div>
        <p className="font-mono text-sm text-white/70">
          vs {data?.user?.name ?? 'Loading...'}
        </p>

        <p className="mt-1 text-xs text-white/40">
          {new Date(battle.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div
        className={`rounded-full border px-3 py-1 text-xs font-bold ${
          isWin
            ? 'border-lime-300 text-lime-300'
            : 'border-pink-300 text-pink-300'
        }`}
      >
        {isWin ? 'WIN' : 'LOSE'}
      </div>
    </div>
  );
}
