import { LessonWatchEventsTable } from '@db/schemas/lesson-watch-events';

export const recordWatchTime = async (
  _: unknown,
  { lessonId, teacherId, studentId, watchedSeconds }: { lessonId: string; teacherId: string; studentId: string; watchedSeconds: number },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db || !lessonId || !teacherId || !studentId) return false;
  try {
    await db
      .insert(LessonWatchEventsTable)
      .values({ id: crypto.randomUUID(), lessonId, teacherId, studentId, watchedSeconds })
      .run();
  } catch {
    return false;
  }
  return true;
};
