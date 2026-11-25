import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const deleteLesson = async (_: unknown, { id }: { id: string }, { db }: any) => {
  if (!db) throw new Error('Database not available');
  const result = await db.delete(LessonsTable).where(eq(LessonsTable.id, id)).returning();
  return result.length > 0;
};
