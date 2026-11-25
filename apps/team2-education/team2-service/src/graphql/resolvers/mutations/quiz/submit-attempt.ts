import { QuizAttemptsTable } from '@db/schemas/quiz-attempts';
import { QuizQuestionsTable } from '@db/schemas/quiz-questions';
import { QuizzesTable } from '@db/schemas/quizzes';
import { LessonsTable } from '@db/schemas/lessons';
import { EnrollmentsTable } from '@db/schemas/enrollments';
import { and, eq } from 'drizzle-orm';

export const submitQuizAttempt = async (
  _: unknown,
  { quizId, studentId, answers }: { quizId: string; studentId: string; answers: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');

  const questions = await db.select().from(QuizQuestionsTable).where(eq(QuizQuestionsTable.quizId, quizId)).all();
  const parsed = JSON.parse(answers) as Record<string, string>;

  const correct = questions.filter(
    (q: typeof QuizQuestionsTable.$inferSelect) => parsed[q.id] === q.correctAnswer
  ).length;
  const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

  const [row] = await db
    .insert(QuizAttemptsTable)
    .values({ id: crypto.randomUUID(), quizId, studentId, score, answers })
    .returning();

  // Auto-update enrollment progress
  const theQuiz = await db.select().from(QuizzesTable).where(eq(QuizzesTable.id, quizId)).get();
  if (theQuiz) {
    const teacherId = theQuiz.teacherId;

    const allLessons = await db
      .select({ label: LessonsTable.label })
      .from(LessonsTable)
      .where(eq(LessonsTable.teacherId, teacherId))
      .all();
    const totalLabels = new Set(
      (allLessons as { label: string }[]).map(l => l.label).filter(Boolean)
    ).size;

    if (totalLabels > 0) {
      const completedRows = await db
        .select({ label: QuizzesTable.label })
        .from(QuizAttemptsTable)
        .innerJoin(QuizzesTable, eq(QuizAttemptsTable.quizId, QuizzesTable.id))
        .where(
          and(
            eq(QuizAttemptsTable.studentId, studentId),
            eq(QuizzesTable.teacherId, teacherId)
          )
        )
        .all();
      const completedLabels = new Set(
        (completedRows as { label: string }[]).map(r => r.label).filter(Boolean)
      ).size;

      const progress = Math.min(100, Math.round((completedLabels / totalLabels) * 100));
      await db
        .update(EnrollmentsTable)
        .set({ progress })
        .where(
          and(
            eq(EnrollmentsTable.studentId, studentId),
            eq(EnrollmentsTable.teacherId, teacherId)
          )
        );
    }
  }

  return { ...row, completedAt: new Date(row.completedAt * 1000).toISOString() };
};