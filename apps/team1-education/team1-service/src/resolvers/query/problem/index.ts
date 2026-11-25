import { drizzleProvider } from '@/db';
import { problemTable } from '@/db/schema';
import { QueryResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

export const problem: QueryResolvers['problem'] = async (_, { id }) => {
  const db = drizzleProvider();

  const result = await db.query.problemTable.findFirst({
    where: eq(problemTable.id, id),
  });

  return result ?? null;
};

export const problems: QueryResolvers['problems'] = async (_, { userId }) => {
  const db = drizzleProvider();

  return db.select().from(problemTable).where(eq(problemTable.userId, userId));
};
