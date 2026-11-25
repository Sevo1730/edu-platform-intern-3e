import { EnrollmentsTable } from '@db/schemas/enrollments';
import { UsersTable } from '@db/schemas/users';
import { eq, inArray } from 'drizzle-orm';

export const subscribers = async (
  _: unknown,
  { teacherId }: { teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return [];
  const enrollments = await db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.teacherId, teacherId)).all();
  if (enrollments.length === 0) return [];

  const studentIds = enrollments.map((enrollment: typeof EnrollmentsTable.$inferSelect) => enrollment.studentId);
  const users = await db.select().from(UsersTable).where(inArray(UsersTable.id, studentIds)).all();
  const userMap = new Map(users.map((user: typeof UsersTable.$inferSelect) => [user.id, user]));

  return enrollments
    .map((enrollment: typeof EnrollmentsTable.$inferSelect) => {
      const user = userMap.get(enrollment.studentId);
      return {
        id: enrollment.studentId,
        name: user?.name ?? 'Unknown',
        progress: enrollment.progress,
        enrolledAt: new Date(enrollment.createdAt * 1000).toISOString(),
      };
    })
    .sort((a, b) => b.progress - a.progress || a.name.localeCompare(b.name));
};
