import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { users } from './users.schema';

export const problemHistories = sqliteTable('problem_histories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  studentId: text('student_id')
    .references(() => users.id)
    .notNull(),
  imageUrl: text('image_url'),
  userQuestion: text('user_question'),
  aiExplanation: text('ai_explanation'),
  mediaUrl: text('media_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(
    () => new Date(),
  ),
});
