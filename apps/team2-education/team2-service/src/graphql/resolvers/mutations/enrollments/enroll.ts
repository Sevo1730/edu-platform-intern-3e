import { EnrollmentsTable } from '@db/schemas/enrollments';
import { and, eq } from 'drizzle-orm';

export const enroll = async (
  _: unknown,
  { studentId, teacherId }: { studentId: string; teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const existing = await db
    .select()
    .from(EnrollmentsTable)
    .where(and(eq(EnrollmentsTable.studentId, studentId), eq(EnrollmentsTable.teacherId, teacherId)))
    .get();
  if (existing) return existing;
  const [row] = await db
    .insert(EnrollmentsTable)
    .values({ id: crypto.randomUUID(), studentId, teacherId, progress: 0 })
    .returning();
  return row;
};
