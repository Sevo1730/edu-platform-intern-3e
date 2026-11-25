import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { users } from './users.schema';
import { problemHistories } from './history.schema';

export const tests = sqliteTable('tests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  studentId: text('student_id')
    .references(() => users.id)
    .notNull(),
  type: text('type', {
    enum: ['mbti', 'placement', 'reinforcement'],
  }).notNull(),
  relatedProblemId: integer('related_problem_id').references(
    () => problemHistories.id,
  ),
  questionsData: text('questions_data', { mode: 'json' }),
  score: integer('score'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
});
