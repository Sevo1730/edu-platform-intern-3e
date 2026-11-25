import { QuizQuestionsTable } from '@db/schemas/quiz-questions';
import { eq } from 'drizzle-orm';

export const updateQuizQuestion = async (
  _: unknown,
  { id, question, options, correctAnswer }: { id: string; question?: string; options?: string[]; correctAnswer?: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');

  const updates: Partial<typeof QuizQuestionsTable.$inferInsert> = {};
  if (question !== undefined) updates.question = question;
  if (options !== undefined) updates.options = JSON.stringify(options);
  if (correctAnswer !== undefined) updates.correctAnswer = correctAnswer;

  const [updated] = await db
    .update(QuizQuestionsTable)
    .set(updates)
    .where(eq(QuizQuestionsTable.id, id))
    .returning();

  if (!updated) throw new Error('Question not found');

  return { ...updated, options: JSON.parse(updated.options as string) };
};
