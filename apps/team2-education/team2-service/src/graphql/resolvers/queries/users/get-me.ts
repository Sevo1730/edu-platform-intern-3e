import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const me = async (_: unknown, { id }: { id: string }, { db }: any) => {
  if (!db) return null;
  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, id)).get();
  return user ?? null;
};
