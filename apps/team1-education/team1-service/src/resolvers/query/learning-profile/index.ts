import { drizzleProvider } from '@/db';
import { learningProfileTable } from '@/db/schema';
import { QueryResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

export const learningProfile: QueryResolvers['learningProfile'] = async (
  _,
  { userId },
) => {
  const db = drizzleProvider();

  const result = await db.query.learningProfileTable.findFirst({
    where: eq(learningProfileTable.userId, userId),
  });

  return result ?? null;
};
