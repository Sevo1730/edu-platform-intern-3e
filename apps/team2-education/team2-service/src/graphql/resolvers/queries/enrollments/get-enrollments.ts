import { EnrollmentsTable } from '@db/schemas/enrollments';
import { QuizzesTable } from '@db/schemas/quizzes';
import { QuizAttemptsTable } from '@db/schemas/quiz-attempts';
import { and, eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const enrollments = async (_: unknown, { studentId }: { studentId: string }, { db }: any) => {
  if (!db) return [];
  const list = await db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.studentId, studentId)).all();

  return Promise.all(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    list.map(async (enrollment: any) => {
      const quizzes = await db.select().from(QuizzesTable).where(eq(QuizzesTable.teacherId, enrollment.teacherId)).all();
      if (quizzes.length === 0) return { ...enrollment, avgQuizScore: 0 };

      const scores = await Promise.all(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        quizzes.map(async (quiz: any) => {
          const attempts = await db.select().from(QuizAttemptsTable)
            .where(and(eq(QuizAttemptsTable.quizId, quiz.id), eq(QuizAttemptsTable.studentId, studentId)))
            .all();
          if (attempts.length === 0) return null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          return Math.max(...attempts.map((a: any) => a.score));
        })
      );

      const valid = scores.filter((s): s is number => s !== null);
      const avgQuizScore = valid.length > 0 ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length) : 0;
      return { ...enrollment, avgQuizScore };
    })
  );
};
