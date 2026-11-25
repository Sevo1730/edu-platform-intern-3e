import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { nanoid } from 'nanoid';

export const learningProfileTable = sqliteTable('learning_profiles', {
  id: text('id')
    .$defaultFn(() => nanoid())
    .primaryKey()
    .notNull(),
  userId: text('user_id').notNull().unique(),
  mbtiType: text('mbti_type'),
  preferredMode: text('preferred_mode'),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
  updatedAt: text('updated_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});
