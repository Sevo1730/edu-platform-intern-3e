import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lessons = async (_: unknown, { teacherId }: { teacherId: string }, { db }: any) => {
  if (!db) return [];
  return db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all();
};
