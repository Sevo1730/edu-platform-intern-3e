import { EnrollmentsTable } from '@db/schemas/enrollments';
import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { eq, inArray } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const subscribedTeachers = async (_: unknown, { studentId }: { studentId: string }, { db }: any) => {
  if (!db) return [];

  const myEnrollments = await db
    .select()
    .from(EnrollmentsTable)
    .where(eq(EnrollmentsTable.studentId, studentId))
    .all();

  if (myEnrollments.length === 0) return [];

  const teacherIds = myEnrollments.map((e: typeof EnrollmentsTable.$inferSelect) => e.teacherId);

  const [teacherRows, users, allEnrollments, reviews, lessons] = await Promise.all([
    db.select().from(TeachersTable).where(inArray(TeachersTable.id, teacherIds)).all(),
    db.select().from(UsersTable).where(inArray(UsersTable.id, teacherIds)).all(),
    db.select().from(EnrollmentsTable).where(inArray(EnrollmentsTable.teacherId, teacherIds)).all(),
    db.select().from(ReviewsTable).where(inArray(ReviewsTable.teacherId, teacherIds)).all(),
    db.select().from(LessonsTable).where(inArray(LessonsTable.teacherId, teacherIds)).all(),
  ]);

  const userMap = Object.fromEntries(users.map((u: typeof UsersTable.$inferSelect) => [u.id, u]));

  const enrollCountMap: Record<string, number> = {};
  for (const e of allEnrollments) {
    enrollCountMap[e.teacherId] = (enrollCountMap[e.teacherId] ?? 0) + 1;
  }

  const ratingMap: Record<string, { sum: number; count: number }> = {};
  for (const r of reviews) {
    if (!ratingMap[r.teacherId]) ratingMap[r.teacherId] = { sum: 0, count: 0 };
    ratingMap[r.teacherId].sum += r.rating;
    ratingMap[r.teacherId].count += 1;
  }

  const lessonsMap: Record<string, typeof LessonsTable.$inferSelect[]> = {};
  for (const l of lessons) {
    if (!lessonsMap[l.teacherId]) lessonsMap[l.teacherId] = [];
    lessonsMap[l.teacherId].push(l);
  }

  return teacherRows.map((t: typeof TeachersTable.$inferSelect) => {
    const rating = ratingMap[t.id];
    return {
      ...t,
      name: userMap[t.id]?.name ?? '',
      email: userMap[t.id]?.email ?? '',
      subscriberCount: enrollCountMap[t.id] ?? 0,
      avgRating: rating ? rating.sum / rating.count : 0,
      lessons: lessonsMap[t.id] ?? [],
    };
  });
};
