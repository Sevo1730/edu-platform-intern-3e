import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { nanoid } from 'nanoid';

export const problemAttemptTable = sqliteTable('problem_attempts', {
  id: text('id')
    .$defaultFn(() => nanoid())
    .primaryKey()
    .notNull(),
  userId: text('user_id').notNull(),
  problemId: text('problem_id').notNull(),
  answer: text('answer').notNull(),
  isCorrect: integer('is_correct', { mode: 'boolean' }),
  feedback: text('feedback'),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});
