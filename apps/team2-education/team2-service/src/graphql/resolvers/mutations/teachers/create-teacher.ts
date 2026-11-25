import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

export const createTeacher = async (
  _: unknown,
  { userId, subject, bio, color = '#6366F1' }: { userId: string; subject: string; bio: string; color?: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  await db.insert(TeachersTable).values({ id: userId, subject, bio, color });
  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, userId)).get();
  return { id: userId, subject, bio, color, name: user?.name ?? '', email: user?.email ?? '', subscriberCount: 0, avgRating: 0, lessons: [] };
};
