import { drizzleProvider } from '@/db';
import { problemAttemptTable } from '@/db/schema';
import { QueryResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

export const problemAttempts: QueryResolvers['problemAttempts'] = async (
  _,
  { problemId },
) => {
  const db = drizzleProvider();

  return db
    .select()
    .from(problemAttemptTable)
    .where(eq(problemAttemptTable.problemId, problemId));
};

export const userAttempts: QueryResolvers['userAttempts'] = async (
  _,
  { userId },
) => {
  const db = drizzleProvider();

  return db
    .select()
    .from(problemAttemptTable)
    .where(eq(problemAttemptTable.userId, userId));
};
