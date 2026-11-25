import { getDB } from '@db/drizzle';
import { CoursesTable } from '@db/schemas/courses';
import { eq } from 'drizzle-orm';

export const deleteCourse = async (_: unknown, { id }: { id: string }) => {
  const result = await getDB().delete(CoursesTable).where(eq(CoursesTable.id, id)).returning();
  return result.length > 0;
};
