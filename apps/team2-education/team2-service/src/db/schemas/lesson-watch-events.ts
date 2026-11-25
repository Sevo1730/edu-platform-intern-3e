import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const LessonWatchEventsTable = sqliteTable('lesson_watch_events', {
  id: text('id').primaryKey(),
  lessonId: text('lesson_id').notNull(),
  teacherId: text('teacher_id').notNull(),
  studentId: text('student_id').notNull(),
  watchedSeconds: integer('watched_seconds').notNull().default(0),
  recordedAt: integer('recorded_at').notNull().default(sql`(unixepoch())`),
});

export type LessonWatchEventSelect = typeof LessonWatchEventsTable.$inferSelect;
export type LessonWatchEventInsert = typeof LessonWatchEventsTable.$inferInsert;
