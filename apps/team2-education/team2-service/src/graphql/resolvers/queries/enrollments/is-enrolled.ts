import { EnrollmentsTable } from '@db/schemas/enrollments';
import { and, eq } from 'drizzle-orm';

export const isEnrolled = async (
  _: unknown,
  { studentId, teacherId }: { studentId: string; teacherId: string },
  { db }: any
) => {
  if (!db) return false;
  const row = await db
    .select()
    .from(EnrollmentsTable)
    .where(and(eq(EnrollmentsTable.studentId, studentId), eq(EnrollmentsTable.teacherId, teacherId)))
    .get();
  return !!row;
};
