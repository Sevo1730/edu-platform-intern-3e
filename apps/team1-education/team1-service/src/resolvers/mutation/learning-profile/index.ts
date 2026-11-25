import { drizzleProvider } from '@/db';
import { learningProfileTable } from '@/db/schema';
import { MutationResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

export const upsertLearningProfile: MutationResolvers['upsertLearningProfile'] =
  async (_, { input }) => {
    const db = drizzleProvider();
    const now = new Date().toISOString();

    const existingProfile = await db.query.learningProfileTable.findFirst({
      where: eq(learningProfileTable.userId, input.userId),
    });

    if (existingProfile) {
      const [updatedProfile] = await db
        .update(learningProfileTable)
        .set({
          mbtiType: input.mbtiType,
          preferredMode: input.preferredMode,
          updatedAt: now,
        })
        .where(eq(learningProfileTable.userId, input.userId))
        .returning();

      return updatedProfile;
    }

    const [profile] = await db
      .insert(learningProfileTable)
      .values({
        userId: input.userId,
        mbtiType: input.mbtiType,
        preferredMode: input.preferredMode,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return profile;
  };
