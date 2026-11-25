import { TeachersTable } from '@db/schemas/teachers';
import { UsersTable } from '@db/schemas/users';
import { EnrollmentsTable } from '@db/schemas/enrollments';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { inArray } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const teachers = async (_: unknown, __: unknown, { db }: any) => {
  if (!db) return [];

  const rows = await db.select().from(TeachersTable).all();
  if (rows.length === 0) return [];

  const ids = rows.map((t: typeof TeachersTable.$inferSelect) => t.id);

  const [users, enrollments, reviews, lessons] = await Promise.all([
    db.select().from(UsersTable).where(inArray(UsersTable.id, ids)).all(),
    db.select().from(EnrollmentsTable).where(inArray(EnrollmentsTable.teacherId, ids)).all(),
    db.select().from(ReviewsTable).where(inArray(ReviewsTable.teacherId, ids)).all(),
    db.select().from(LessonsTable).where(inArray(LessonsTable.teacherId, ids)).all(),
  ]);

  const userMap = Object.fromEntries(users.map((u: typeof UsersTable.$inferSelect) => [u.id, u]));

  const enrollCountMap: Record<string, number> = {};
  for (const e of enrollments) {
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

  return rows.map((t: typeof TeachersTable.$inferSelect) => {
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
