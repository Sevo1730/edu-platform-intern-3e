import { QuizAttemptsTable } from '@db/schemas/quiz-attempts';
import { and, eq } from 'drizzle-orm';

export const quizAttempts = async (
  _: unknown,
  { quizId, studentId }: { quizId: string; studentId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return [];
  const rows = await db
    .select()
    .from(QuizAttemptsTable)
    .where(and(eq(QuizAttemptsTable.quizId, quizId), eq(QuizAttemptsTable.studentId, studentId)))
    .all();
  return rows.map((a: typeof QuizAttemptsTable.$inferSelect) => ({
    ...a,
    completedAt: new Date(a.completedAt * 1000).toISOString(),
  }));
};
