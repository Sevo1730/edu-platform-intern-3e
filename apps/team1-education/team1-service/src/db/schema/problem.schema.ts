import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { nanoid } from 'nanoid';

export const problemTable = sqliteTable('problems', {
  id: text('id')
    .$defaultFn(() => nanoid())
    .primaryKey()
    .notNull(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  explanation: text('explanation'),
  recommendedMode: text('recommended_mode'),
  createdAt: text('created_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
  updatedAt: text('updated_at')
    .$defaultFn(() => new Date().toISOString())
    .notNull(),
});
