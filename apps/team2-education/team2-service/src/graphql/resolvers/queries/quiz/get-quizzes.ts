import { QuizzesTable } from '@db/schemas/quizzes';
import { QuizQuestionsTable } from '@db/schemas/quiz-questions';
import { eq } from 'drizzle-orm';

export const quizzes = async (
  _: unknown,
  { teacherId }: { teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return [];
  const qs = await db.select().from(QuizzesTable).where(eq(QuizzesTable.teacherId, teacherId)).all();
  return Promise.all(
    qs.map(async (q: typeof QuizzesTable.$inferSelect) => {
      const questions = await db.select().from(QuizQuestionsTable).where(eq(QuizQuestionsTable.quizId, q.id)).all();
      return {
        ...q,
        createdAt: new Date(q.createdAt * 1000).toISOString(),
        questions: questions.map((qn: typeof QuizQuestionsTable.$inferSelect) => ({
          ...qn,
          options: JSON.parse(qn.options) as string[],
        })),
      };
    })
  );
};