import { LessonWatchEventsTable } from '@db/schemas/lesson-watch-events';
import { LessonsTable } from '@db/schemas/lessons';
import { eq } from 'drizzle-orm';

export const lessonWatchStats = async (
  _: unknown,
  { teacherId }: { teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return [];

  let events: typeof LessonWatchEventsTable.$inferSelect[] = [];
  let lessons: typeof LessonsTable.$inferSelect[] = [];
  try {
    [events, lessons] = await Promise.all([
      db.select().from(LessonWatchEventsTable).where(eq(LessonWatchEventsTable.teacherId, teacherId)).all(),
      db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all(),
    ]);
  } catch {
    return [];
  }

  const lessonMap = new Map(
    (lessons as typeof LessonsTable.$inferSelect[]).map((lesson) => [lesson.id, lesson])
  );

  const grouped = new Map<
    string,
    { totalWatchSeconds: number; viewCount: number; studentIds: Set<string> }
  >();
  for (const e of events as typeof LessonWatchEventsTable.$inferSelect[]) {
    const existing = grouped.get(e.lessonId) ?? {
      totalWatchSeconds: 0,
      viewCount: 0,
      studentIds: new Set<string>(),
    };
    existing.totalWatchSeconds += e.watchedSeconds;
    existing.viewCount += 1;
    existing.studentIds.add(e.studentId);
    grouped.set(e.lessonId, {
      totalWatchSeconds: existing.totalWatchSeconds,
      viewCount: existing.viewCount,
      studentIds: existing.studentIds,
    });
  }

  const results = (lessons as typeof LessonsTable.$inferSelect[]).map((lesson) => {
    const stat = grouped.get(lesson.id);
    const totalWatchSeconds = stat?.totalWatchSeconds ?? 0;
    const viewCount = stat?.viewCount ?? 0;
    const uniqueStudentCount = stat?.studentIds.size ?? 0;

    return {
      lessonId: lesson.id,
      title: lesson.title,
      label: lesson.label,
      avgWatchSeconds: viewCount > 0 ? Math.round(totalWatchSeconds / viewCount) : 0,
      totalWatchSeconds,
      viewCount,
      uniqueStudentCount,
    };
  });

  for (const [lessonId, stat] of grouped.entries()) {
    if (lessonMap.has(lessonId)) continue;
    const lesson = lessonMap.get(lessonId);
    results.push({
      lessonId,
      title: lesson?.title ?? 'Устгагдсан хичээл',
      label: lesson?.label ?? '—',
      avgWatchSeconds: stat.viewCount > 0 ? Math.round(stat.totalWatchSeconds / stat.viewCount) : 0,
      totalWatchSeconds: stat.totalWatchSeconds,
      viewCount: stat.viewCount,
      uniqueStudentCount: stat.studentIds.size,
    });
  }

  return results.sort((a, b) =>
    b.viewCount - a.viewCount ||
    b.totalWatchSeconds - a.totalWatchSeconds ||
    a.title.localeCompare(b.title)
  );
};
