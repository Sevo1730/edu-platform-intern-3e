import { drizzleProvider } from '@/db';
import { trees } from '@/db/schema';
import { QueryResolvers } from '@/generated';
import { eq } from 'drizzle-orm';

const DEFAULT_TREE_LEVEL = -1;
const DEFAULT_TREE_EXPERIENCE = 0;

const toTreeResult = (tree: typeof trees.$inferSelect) => ({
  ...tree,
  id: String(tree.id),
  level: tree.level ?? DEFAULT_TREE_LEVEL,
  experience: tree.experience ?? DEFAULT_TREE_EXPERIENCE,
});

export const tree: QueryResolvers['tree'] = async (_, { userId }) => {
  const db = drizzleProvider();

  const existingTree = await db.query.trees.findFirst({
    where: eq(trees.studentId, userId),
  });

  if (existingTree) {
    return toTreeResult(existingTree);
  }

  const now = new Date();
  const [createdTree] = await db
    .insert(trees)
    .values({
      studentId: userId,
      level: DEFAULT_TREE_LEVEL,
      experience: DEFAULT_TREE_EXPERIENCE,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return toTreeResult(createdTree);
};
