import { getDB, users, purchasedAvatars } from '@/db';
import { eq } from 'drizzle-orm';

export const avatarMutation = {
  purchaseAvatar: async (
    _: any,
    { avatarId }: { avatarId: number },
    context: any,
  ) => {
    if (!context.userId) throw new Error('Not authenticated');
    const DB = getDB();

    const [user] = await DB.select().from(users).where(eq(users.id, context.userId));
    if (!user) throw new Error('User not found');

    const [purchased] = await DB.insert(purchasedAvatars)
      .values({
        avatarId,
        userId: context.userId,
      })
      .returning();

    return purchased;
  },

  updateUserCoins: async (
    _: any,
    { coins }: { coins: number },
    context: any,
  ) => {
    if (!context.userId) throw new Error('Not authenticated');
    const DB = getDB();

    const [updated] = await DB.update(users)
      .set({ coins })
      .where(eq(users.id, context.userId))
      .returning();

    return updated;
  },

  updateUserAvatar: async (
    _: any,
    { avatarId }: { avatarId: number },
    context: any,
  ) => {
    if (!context.userId) throw new Error('Not authenticated');
    const DB = getDB();

    const [updated] = await DB.update(users)
      .set({ avatarId })
      .where(eq(users.id, context.userId))
      .returning();

    return updated;
  },
};