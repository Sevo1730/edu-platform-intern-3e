import { drizzleProvider } from '@/db';
import { users as usersTable } from '@/db/schema';
import { QueryResolvers, Role, User } from '@/generated';
import { eq } from 'drizzle-orm';

const toUserResult = (user: typeof usersTable.$inferSelect): User => ({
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

export const user: QueryResolvers['user'] = async (_, { id }) => {
  const db = drizzleProvider();
  const result = await db.query.users.findFirst({
    where: eq(usersTable.id, id),
  });

  return result ? toUserResult(result) : null;
};

export const userByEmail: QueryResolvers['userByEmail'] = async (
  _,
  { email },
) => {
  const db = drizzleProvider();
  const result = await db.query.users.findFirst({
    where: eq(usersTable.email, email),
  });

  return result ? toUserResult(result) : null;
};

export const users: QueryResolvers['users'] = async () => {
  const db = drizzleProvider();
  const results = await db.select().from(usersTable);

  return results.map(toUserResult);
};

export const me: QueryResolvers['me'] = async () => {
  return null;
};
