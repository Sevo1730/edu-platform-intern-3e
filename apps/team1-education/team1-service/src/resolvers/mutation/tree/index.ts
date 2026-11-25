import { drizzleProvider } from '@/db';
import { trees } from '@/db/schema';
import { MutationResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

const DEFAULT_TREE_EXPERIENCE = 0;

const toTreeResult = (tree: typeof trees.$inferSelect) => ({
  ...tree,
  id: String(tree.id),
  level: tree.level ?? -1,
  experience: tree.experience ?? DEFAULT_TREE_EXPERIENCE,
});

export const upsertTree: MutationResolvers['upsertTree'] = async (
  _,
  { input },
) => {
  const db = drizzleProvider();
  const now = new Date();

  const existingTree = await db.query.trees.findFirst({
    where: eq(trees.studentId, input.userId),
  });

  if (existingTree) {
    const [updatedTree] = await db
      .update(trees)
      .set({
        level: input.level,
        experience: input.experience ?? DEFAULT_TREE_EXPERIENCE,
        updatedAt: now,
      })
      .where(eq(trees.studentId, input.userId))
      .returning();

    return toTreeResult(updatedTree);
  }

  const [createdTree] = await db
    .insert(trees)
    .values({
      studentId: input.userId,
      level: input.level,
      experience: input.experience ?? DEFAULT_TREE_EXPERIENCE,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return toTreeResult(createdTree);
};
