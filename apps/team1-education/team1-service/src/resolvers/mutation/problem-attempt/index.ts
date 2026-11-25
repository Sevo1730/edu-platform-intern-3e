import { drizzleProvider } from '@/db';
import { problemAttemptTable } from '@/db/schema';
import { MutationResolvers } from '@/generated';

export const createProblemAttempt: MutationResolvers['createProblemAttempt'] =
  async (_, { input }) => {
    const db = drizzleProvider();

    const [attempt] = await db
      .insert(problemAttemptTable)
      .values({
        userId: input.userId,
        problemId: input.problemId,
        answer: input.answer,
        isCorrect: input.isCorrect,
        feedback: input.feedback,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return attempt;
  };
