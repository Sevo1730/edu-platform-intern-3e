import { getDB } from '@db/drizzle';
import { TeachersTable } from '@db/schemas/teachers';
import { eq } from 'drizzle-orm';

type Args = {
  teacherId: string;
  aiTopic: string;
  aiScope: string;
  aiApproach: string;
  aiTarget: string;
  aiPrerequisites: string;
};

export const updateTeacherAI = async (_: unknown, args: Args) => {
  const { teacherId, ...aiFields } = args;
  const db = getDB();

  const [updated] = await db
    .update(TeachersTable)
    .set({
      aiTopic: aiFields.aiTopic,
      aiScope: aiFields.aiScope,
      aiApproach: aiFields.aiApproach,
      aiTarget: aiFields.aiTarget,
      aiPrerequisites: aiFields.aiPrerequisites,
    })
    .where(eq(TeachersTable.id, teacherId))
    .returning();

  if (!updated) throw new Error('Teacher not found');
  return updated;
};
