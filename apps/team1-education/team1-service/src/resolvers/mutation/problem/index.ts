import { drizzleProvider } from '@/db';
import { problemTable } from '@/db/schema';
import { MutationResolvers } from '@/generated';

export const createProblem: MutationResolvers['createProblem'] = async (
  _,
  { input },
) => {
  const db = drizzleProvider();
  const now = new Date().toISOString();

  const [problem] = await db
    .insert(problemTable)
    .values({
      userId: input.userId,
      title: input.title,
      content: input.content,
      explanation: input.explanation,
      recommendedMode: input.recommendedMode,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return problem;
};
