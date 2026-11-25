import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

export const updateLesson = async (
  _: unknown,
  args: { id: string; title: string; description: string; label: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) throw new Error('Database not available');
  const [row] = await db
    .update(LessonsTable)
    .set({ title: args.title, description: args.description, label: args.label })
    .where(eq(LessonsTable.id, args.id))
    .returning();
  return row;
};
