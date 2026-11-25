import { LessonsTable } from '@db/schemas/lessons';

export const addLesson = async (
  _: unknown,
  args: { teacherId: string; title: string; description: string; type: string; label: string; url: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .insert(LessonsTable)
    .values({ id: crypto.randomUUID(), ...args })
    .returning();
  return row;
};
