import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const messages = pgTable('messages', {
  id:        text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  userId:    text('user_id').notNull(),
  userName:  text('user_name').notNull(),
  text:      text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});