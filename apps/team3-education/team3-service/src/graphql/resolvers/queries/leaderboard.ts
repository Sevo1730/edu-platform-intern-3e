import { getDB } from '@/db/drizzle';
import { users } from '@/db/schemas';
import { desc } from 'drizzle-orm';

export const leaderboard = async (
  _: unknown,
  { limit, offset = 0 }: { limit?: number; offset?: number },
) => {
  const db = getDB();

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      xp: users.xp,
      avatarId: users.avatarId,
      accuracy: users.accuracy,
      wins: users.wins,
      rank: users.rank,
    })
    .from(users)
    .orderBy(desc(users.xp));
  return rows.map((u) => ({
    id: String(u.id),
    name: u.name,
    xp: u.xp ?? 0,
    avatarId: u.avatarId ?? 1,
    accuracy: u.accuracy ?? 0,
    wins: u.wins ?? 0,
    rank: u.rank ?? 'Rookie',
  }));
};
