import { getDB, users } from '@/db';
import { eq } from 'drizzle-orm';

export const userMutation = {
  createUser: async (_: any, { name }: { name: string }, context: any) => {
    console.log('context.userId:', context.userId);
    console.log('name:', name);

    if (!context.userId) throw new Error('Not authenticated');

    const DB = getDB();

    const [existing] = await DB.select()
      .from(users)
      .where(eq(users.id, context.userId));
    if (existing) {
      console.log('👤 User already exists:', existing);
      return existing;
    }

    const [newUser] = await DB.insert(users)
      .values({
        id: context.userId,
        name,
        rank: 'Rookie',
        xp: 0,
        coins: 0,
        wins: 0,
        accuracy: 0,
        streak: 0,
        createdAt: new Date().toISOString(),
      })
      .returning();

    console.log('Created user:', newUser);
    return newUser;
  },
};
