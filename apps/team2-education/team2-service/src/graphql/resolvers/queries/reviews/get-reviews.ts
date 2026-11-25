import { ReviewsTable } from '@db/schemas/reviews';
import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const reviews = async (_: unknown, { teacherId }: { teacherId: string }, { db }: any) => {
  if (!db) return [];
  const rows = await db.select().from(ReviewsTable).where(eq(ReviewsTable.teacherId, teacherId)).all();
  return Promise.all(rows.map(async (r: typeof ReviewsTable.$inferSelect) => {
    const user = await db.select().from(UsersTable).where(eq(UsersTable.id, r.studentId)).get();
    return {
      ...r,
      studentName: user?.name ?? 'Unknown',
      createdAt: new Date(r.createdAt * 1000).toISOString(),
    };
  }));
};
