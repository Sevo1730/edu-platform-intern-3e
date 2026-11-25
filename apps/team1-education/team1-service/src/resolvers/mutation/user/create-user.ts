import { drizzleProvider } from '@/db';
import { users } from '@/db/schema';
import { MutationResolvers, Role, User } from '@/generated';
import { eq } from 'drizzle-orm';

const toUserResult = (user: typeof users.$inferSelect): User => ({
  id: user.id,
  email: user.email,
  firstName: user.firstName,
  nickname: user.firstName,
  role: Role.Student,
  mbti: null,
  currentLevel: null,
  grade: null,
  waterDrops: 0,
  problemHistories: [],
  roadmaps: [],
  createdAt: null,
});

export const createUser: MutationResolvers['createUser'] = async (
  _,
  { input },
) => {
  const db = drizzleProvider();

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  if (existingUser) {
    return toUserResult(existingUser);
  }

  const [user] = await db
    .insert(users)
    .values({
      email: input.email,
      firstName: input.firstName || 'User',
    })
    .returning();

  return toUserResult(user);
};
