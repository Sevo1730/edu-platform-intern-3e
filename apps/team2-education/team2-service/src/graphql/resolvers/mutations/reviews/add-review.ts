import { ReviewsTable } from '@db/schemas/reviews';
import { UsersTable } from '@db/schemas/users';
import { eq } from 'drizzle-orm';

export const addReview = async (
  _: unknown,
  { teacherId, studentId, rating, text }: { teacherId: string; studentId: string; rating: number; text: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .insert(ReviewsTable)
    .values({ id: crypto.randomUUID(), teacherId, studentId, rating, text })
    .returning();
  const user = await db.select().from(UsersTable).where(eq(UsersTable.id, studentId)).get();
  return { ...row, studentName: user?.name ?? 'Unknown', createdAt: new Date(row.createdAt * 1000).toISOString() };
};
