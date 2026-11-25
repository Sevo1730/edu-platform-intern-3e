import { getDB } from '@db/drizzle';
import { CoursesTable } from '@db/schemas/courses';

export const addCourse = async (_: unknown, { title, description }: { title: string; description: string }) => {
  const [row] = await getDB().insert(CoursesTable)
    .values({ id: crypto.randomUUID(), title, description, published: false })
    .returning();
  return row;
};
