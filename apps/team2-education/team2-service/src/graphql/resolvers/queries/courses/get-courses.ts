import { getDB } from '@db/drizzle';
import { CoursesTable } from '@db/schemas/courses';

export const courses = async () => getDB().select().from(CoursesTable).all();
