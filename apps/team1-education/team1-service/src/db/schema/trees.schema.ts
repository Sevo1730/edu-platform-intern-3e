import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { users } from './users.schema';

export const trees = sqliteTable('trees', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  studentId: text('student_id')
    .references(() => users.id)
    .notNull()
    .unique(),
  level: integer('level').default(-1),
  experience: integer('experience').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
});
