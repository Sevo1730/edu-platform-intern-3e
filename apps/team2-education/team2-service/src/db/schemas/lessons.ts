import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const LessonsTable = sqliteTable('lessons', {
  id: text('id').primaryKey(),
  teacherId: text('teacher_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  type: text('type', { enum: ['video', 'pdf'] }).notNull(),
  label: text('label').notNull(),
  url: text('url').notNull(),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

export type LessonSelect = typeof LessonsTable.$inferSelect;
export type LessonInsert = typeof LessonsTable.$inferInsert;
