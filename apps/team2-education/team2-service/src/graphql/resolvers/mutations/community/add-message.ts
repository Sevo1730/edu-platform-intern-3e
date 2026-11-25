import { CommunityMessagesTable } from '@db/schemas/community-messages';
import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

export const addCommunityMessage = async (
  _: unknown,
  { teacherId, userId, text }: { teacherId: string; userId: string; text: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .insert(CommunityMessagesTable)
    .values({ id: crypto.randomUUID(), teacherId, userId, text })
    .returning();
  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, userId)).get();
  return { ...row, userName: user?.name ?? 'Unknown', createdAt: new Date(row.createdAt * 1000).toISOString() };
};
