import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { users } from './users.schema';

export const roadmaps = sqliteTable('roadmaps', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  studentId: text('student_id')
    .references(() => users.id)
    .notNull(),
  targetGoal: text('target_goal').notNull(),
  stepsData: text('steps_data', { mode: 'json' }).notNull(),
  status: text('status', { enum: ['active', 'completed'] }).default('active'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
});
