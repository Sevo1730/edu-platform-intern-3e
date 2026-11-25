import { getDB } from '@/db/drizzle';
import { users, purchasedAvatars } from '@/db';
import { eq } from 'drizzle-orm';

export const user = async (_: any, { id }: { id: string }) => {
  const DB = getDB();

  const [dbUser] = await DB.select().from(users).where(eq(users.id, id));
  if (!dbUser) return null;

  const purchased = await DB.select()
    .from(purchasedAvatars)
    .where(eq(purchasedAvatars.userId, id));

  return {
    ...dbUser,
    purchasedAvatars: purchased,
  };
};