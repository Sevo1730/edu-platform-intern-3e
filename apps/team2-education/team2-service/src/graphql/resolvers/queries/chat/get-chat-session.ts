import { ChatSessionsTable } from '@db/schemas/chat-sessions';
import { and, eq } from 'drizzle-orm';

export const chatSession = async (
  _: unknown,
  { teacherId, studentId }: { teacherId: string; studentId: string },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  { db }: any
) => {
  if (!db) return null;
  const session = await db
    .select()
    .from(ChatSessionsTable)
    .where(and(eq(ChatSessionsTable.teacherId, teacherId), eq(ChatSessionsTable.studentId, studentId)))
    .get();
  if (!session) return null;
  return { ...session, createdAt: new Date(session.createdAt * 1000).toISOString() };
};
