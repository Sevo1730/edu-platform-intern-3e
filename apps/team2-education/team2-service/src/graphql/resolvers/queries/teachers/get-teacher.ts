import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { EnrollmentsTable } from '@db/schemas/enrollments';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const teacher = async (_: unknown, { id }: { id: string }, { db }: any) => {
  if (!db) return null;

  const t = await db.select().from(TeachersTable).where(eq(TeachersTable.id, id)).get();
  if (!t) return null;

  const [user, enrollments, reviews, lessons] = await Promise.all([
    db.select().from(UsersTable).where(eq(UsersTable.id, id)).get(),
    db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.teacherId, id)).all(),
    db.select().from(ReviewsTable).where(eq(ReviewsTable.teacherId, id)).all(),
    db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, id)).all(),
  ]);

  const avgRating = reviews.length > 0
    ? reviews.reduce((sum: number, r: typeof ReviewsTable.$inferSelect) => sum + r.rating, 0) / reviews.length
    : 0;

  return {
    ...t,
    name: user?.name ?? '',
    email: user?.email ?? '',
    subscriberCount: enrollments.length,
    avgRating,
    lessons,
  };
};
