import { EnrollmentsTable } from '@db/schemas/enrollments';
import { ReviewsTable } from '@db/schemas/reviews';
import { LessonsTable } from '@db/schemas/lessons';
import { ProfileViewsTable } from '@db/schemas/profile-views';
import { QuizzesTable } from '@db/schemas/quizzes';
import { QuizAttemptsTable } from '@db/schemas/quiz-attempts';
import { eq } from 'drizzle-orm';

export const teacherStats = async (
  _: unknown,
  { teacherId }: { teacherId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return { totalSubscribers: 0, totalLessons: 0, totalReviews: 0, avgRating: 0, profileViews: 0, avgQuizScore: 0 };

  const [enrollments, lessons, reviews, quizzes] = await Promise.all([
    db.select().from(EnrollmentsTable).where(eq(EnrollmentsTable.teacherId, teacherId)).all(),
    db.select().from(LessonsTable).where(eq(LessonsTable.teacherId, teacherId)).all(),
    db.select().from(ReviewsTable).where(eq(ReviewsTable.teacherId, teacherId)).all(),
    db.select().from(QuizzesTable).where(eq(QuizzesTable.teacherId, teacherId)).all(),
  ]);

  let profileViews: typeof ProfileViewsTable.$inferSelect[] = [];
  try {
    profileViews = await db.select().from(ProfileViewsTable).where(eq(ProfileViewsTable.teacherId, teacherId)).all();
  } catch {
    profileViews = [];
  }

  const avgRating = reviews.length > 0
    ? reviews.reduce((sum: number, r: typeof ReviewsTable.$inferSelect) => sum + r.rating, 0) / reviews.length
    : 0;

  let avgQuizScore = 0;
  if (quizzes.length > 0) {
    const quizIds = (quizzes as typeof QuizzesTable.$inferSelect[]).map((q) => q.id);
    const allAttempts: typeof QuizAttemptsTable.$inferSelect[] = [];
    for (const qid of quizIds) {
      const rows = await db.select().from(QuizAttemptsTable).where(eq(QuizAttemptsTable.quizId, qid)).all();
      allAttempts.push(...rows);
    }
    if (allAttempts.length > 0) {
      avgQuizScore = Math.round(
        allAttempts.reduce((sum, a) => sum + a.score, 0) / allAttempts.length
      );
    }
  }

  return {
    totalSubscribers: enrollments.length,
    totalLessons: lessons.length,
    totalReviews: reviews.length,
    avgRating: Math.round(avgRating * 10) / 10,
    profileViews: profileViews.length,
    avgQuizScore,
  };
};
