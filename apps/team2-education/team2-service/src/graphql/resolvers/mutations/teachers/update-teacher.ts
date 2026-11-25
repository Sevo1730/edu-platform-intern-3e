import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { EnrollmentsTable } from '@db/schemas/enrollments';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

export const updateTeacher = async (
  _: unknown,
  { teacherId, subject, bio, color }: { teacherId: string; subject?: string; bio?: string; color?: string },
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const updates: Partial<{ subject: string; bio: string; color: string }> = {};
  if (subject !== undefined) updates.subject = subject;
  if (bio !== undefined) updates.bio = bio;
  if (color !== undefined) updates.color = color;

  const [updated] = await db
    .update(TeachersTable)
    .set(updates)
    .where(eq(TeachersTable.id, teacherId))
    .returning();
  if (!updated) throw new Error('Teacher not found');

  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, teacherId)).get();
  const enrollments = await db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.teacherId, teacherId)).all();
  const reviews = await db.select().from(ReviewsTable).where(eq(ReviewsTable.teacherId, teacherId)).all();
  const lessons = await db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all();
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum: number, r: typeof ReviewsTable.$inferSelect) => sum + r.rating, 0) / reviews.length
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
