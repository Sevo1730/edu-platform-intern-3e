import { QuizzesTable } from '@db/schemas/quizzes';
import { QuizQuestionsTable } from '@db/schemas/quiz-questions';
import { and, eq } from 'drizzle-orm';

export const quiz = async (
  _: unknown,
  { teacherId, label }: { teacherId: string; label: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return null;
  const q = await db
    .select()
    .from(QuizzesTable)
    .where(and(eq(QuizzesTable.teacherId, teacherId), eq(QuizzesTable.label, label)))
    .get();
  if (!q) return null;
  const questions = await db.select().from(QuizQuestionsTable).where(eq(QuizQuestionsTable.quizId, q.id)).all();
  return {
    ...q,
    createdAt: new Date(q.createdAt * 1000).toISOString(),
    questions: questions.map((qn: typeof QuizQuestionsTable.$inferSelect) => ({
      ...qn,
      options: JSON.parse(qn.options) as string[],
    })),
  };
};
