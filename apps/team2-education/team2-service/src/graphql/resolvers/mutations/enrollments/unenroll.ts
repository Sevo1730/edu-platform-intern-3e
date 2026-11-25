import { EnrollmentsTable } from '@db/schemas/enrollments';
import { and, eq } from 'drizzle-orm';

export const unenroll = async (
  _: unknown,
  { studentId, teacherId }: { studentId: string; teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const result = await db
    .delete(EnrollmentsTable)
    .where(and(eq(EnrollmentsTable.studentId, studentId), eq(EnrollmentsTable.teacherId, teacherId)))
    .returning();
  return result.length > 0;
};
