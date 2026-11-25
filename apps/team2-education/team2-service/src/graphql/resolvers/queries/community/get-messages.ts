import { CommunityMessagesTable } from '@db/schemas/community-messages';
import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const communityMessages = async (_: unknown, { teacherId }: { teacherId: string }, { db }: any) => {
  if (!db) return [];
  const rows = await db.select().from(CommunityMessagesTable).where(eq(CommunityMessagesTable.teacherId, teacherId)).all();
  return Promise.all(rows.map(async (m: typeof CommunityMessagesTable.$inferSelect) => {
    const user = await db.select().from(UsersTable).where(eq(UsersTable.id, m.userId)).get();
    return {
      ...m,
      userName: user?.name ?? 'Unknown',
      createdAt: new Date(m.createdAt * 1000).toISOString(),
    };
  }));
};
