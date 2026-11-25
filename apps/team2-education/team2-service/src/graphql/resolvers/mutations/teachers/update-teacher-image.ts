import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { EnrollmentsTable } from '@db/schemas/enrollments';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

export const updateTeacherImage = async (
  _: unknown,
  { teacherId, profileImage }: { teacherId: string; profileImage: string },
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [updated] = await db
    .update(TeachersTable)
    .set({ profileImage })
    .where(eq(TeachersTable.id, teacherId))
    .returning();
  if (!updated) throw new Error('Teacher not found');

  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, teacherId)).get();
  const enrollments = await db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.teacherId, teacherId)).all();
  const reviews = await db.select().from(ReviewsTable).where(eq(ReviewsTable.teacherId, teacherId)).all();
  const lessons = await db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all();
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s: number, r: typeof ReviewsTable.$inferSelect) => s + r.rating, 0) / reviews.length
      : 0;
  return {
    ...updated,
    name: user?.name ?? '',
    email: user?.email ?? '',
    subscriberCount: enrollments.length,
    avgRating,
    lessons,
  };
};
