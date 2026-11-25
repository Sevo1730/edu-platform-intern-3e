import { EnrollmentsTable } from '@db/schemas/enrollments';
import { and, eq } from 'drizzle-orm';

export const updateProgress = async (
  _: unknown,
  { studentId, teacherId, progress }: { studentId: string; teacherId: string; progress: number },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .update(EnrollmentsTable)
    .set({ progress })
    .where(and(eq(EnrollmentsTable.studentId, studentId), eq(EnrollmentsTable.teacherId, teacherId)))
    .returning();
  return row;
};
