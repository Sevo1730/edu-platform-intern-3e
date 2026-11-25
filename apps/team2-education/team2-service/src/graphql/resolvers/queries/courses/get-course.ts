import { getDB } from '@db/drizzle';
import { CoursesTable } from '@db/schemas/courses';
import { eq } from 'drizzle-orm';

export const course = async (_: unknown, { id }: { id: string }) => {
  const [row] = await getDB().select().from(CoursesTable).where(eq(CoursesTable.id, id));
  return row ?? null;
};
