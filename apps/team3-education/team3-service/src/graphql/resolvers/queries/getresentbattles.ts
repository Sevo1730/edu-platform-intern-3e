import { getDB } from '@/db/drizzle';
import { battles } from '@/db';
import { desc, eq, or } from 'drizzle-orm';

export const userRecentBattles = async (
  _: any,
  { userId }: { userId: string; limit?: number },
) => {
  const DB = getDB();

  return await DB.select()
    .from(battles)
    .where(or(eq(battles.player1Id, userId), eq(battles.player2Id, userId)))
    .orderBy(desc(battles.createdAt));
};
