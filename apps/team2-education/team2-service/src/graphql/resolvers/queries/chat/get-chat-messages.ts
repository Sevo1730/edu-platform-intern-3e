import { ChatMessagesTable } from '@db/schemas/chat-messages';
import { eq } from 'drizzle-orm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const chatMessages = async (_: unknown, { sessionId }: { sessionId: string }, { db }: any) => {
  if (!db) return [];
  const rows = await db.select().from(ChatMessagesTable).where(eq(ChatMessagesTable.sessionId, sessionId)).all();
  return rows.map((m: typeof ChatMessagesTable.$inferSelect) => ({
    ...m,
    createdAt: new Date(m.createdAt * 1000).toISOString(),
  }));
};
